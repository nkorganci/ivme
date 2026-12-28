"""Prepare the exact production ref Git intends to push. Activation happens on the VPS."""
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time
import zipfile

from release import SSH_OPTIONS, check_public_paths, host_alias, ssh

PROJECTS = {
    "ivme": ("ivme", {"ivme-app": None}),
    "wrestling": ("wrestling-club", {"wrestling-app": "web", "wrestling-backend": "backend"}),
    "arapca": ("Arapca", {"arapca-app": None}),
    "prepexpert": ("PrepExpert", {"prepexpert-app": None}),
}


def run(*args, **kwargs):
    return subprocess.run(args, check=True, **kwargs)


def retried(step):
    """Repeat an idempotent server step after a dropped SSH connection."""
    for attempt in range(3):
        try:
            return step()
        except (subprocess.CalledProcessError, RuntimeError):
            if attempt == 2:
                raise
            print("SSH step failed; retrying.", file=sys.stderr, flush=True)
            time.sleep(10 * (attempt + 1))


def load_image(tag, host):
    with subprocess.Popen(["docker", "save", tag], stdout=subprocess.PIPE) as stream:
        try:
            run("ssh", "-C", *SSH_OPTIONS, host, "docker image load", stdin=stream.stdout)
        finally:
            stream.stdout.close()
        if stream.wait():
            raise RuntimeError(f"Could not export {tag}")


def prune_local(images, revision):
    """The server has the new image now. Older versions here only fill the disk and can be rebuilt."""
    for image in images:
        tags = subprocess.run(["docker", "image", "ls", "--format", "{{.Tag}}", image],
                              stdout=subprocess.PIPE, text=True).stdout.split()
        old = [f"{image}:{tag}" for tag in tags if re.fullmatch("[0-9a-f]{40}", tag) and tag != revision]
        if old:
            subprocess.run(["docker", "image", "rm", *old], stdout=subprocess.DEVNULL)


def prepare(project, revision, previous):
    repository, images = PROJECTS[project]
    if not re.fullmatch("[0-9a-f]{40}", revision) or revision == "0" * 40:
        raise ValueError("Expected a production commit")
    run("git", "merge-base", "--is-ancestor", previous, revision)
    names = run("git", "log", "--format=", "--diff-filter=ACMR", "--name-only", "-z",
                f"{previous}..{revision}", stdout=subprocess.PIPE).stdout.decode()
    check_public_paths(names)
    for name in names.split("\0"):
        parts = [p.lower() for p in Path(name.strip()).parts]
        if set(parts) & {"private", "backups", "uploads"} or (parts and (
                parts[-1].endswith((".sqlite", ".db", ".pgpass", ".pfx")) or
                (project == "prepexpert" and parts[-1].endswith(".pdf")))):
            raise ValueError(f"Private file in release: {name}")
    host = host_alias()
    if project == "ivme":
        ssh(host, "sh -s -- check-mail", input=(Path(__file__).with_name("vps.sh")).read_bytes())
    with tempfile.TemporaryDirectory(prefix="tested-release-") as tmp:
        archive = Path(tmp) / "source.zip"
        run("git", "archive", "--format=zip", f"--output={archive}", revision)
        source = Path(tmp) / "source"
        with zipfile.ZipFile(archive) as files:
            files.extractall(source)
        build = ["docker", "build", "--platform", "linux/amd64",
                 "--label", f"org.opencontainers.image.revision={revision}"]
        if project == "ivme":
            build.extend(["--build-arg", f"IVME_REVISION={revision}"])
        if project in ("ivme", "wrestling"):
            # Only the result matters; cacheonly leaves no untagged image behind.
            run(*build, "--target", "release-check", "--output", "type=cacheonly", str(source))
        for image, target in images.items():
            tag = f"{image}:{revision}"
            run(*build, *(["--target", target] if target else []), "-t", tag, str(source))
        if project == "prepexpert":
            run(sys.executable, str(source / "deploy/check-image.py"), f"prepexpert-app:{revision}")
        for image in images:
            retried(lambda tag=f"{image}:{revision}": load_image(tag, host))
        remote = f"/srv/{project}"
        if project != "ivme":
            folder = f"{remote}/releases/{revision}"
            retried(lambda: ssh(host, f"umask 077; mkdir -p {folder}"))
            retried(lambda: run("scp", *SSH_OPTIONS, str(source / "deploy/compose.yaml"),
                                f"{host}:{folder}/compose.yaml"))
        retried(lambda: ssh(host, f"umask 077; mkdir -p {remote}/tested && touch {remote}/tested/{revision}"))
    # Cleanup is housekeeping: a failure must not block the tested release.
    prune_local(images, revision)
    # The nightly crontab runs the installed copy, so each release refreshes it.
    installed = subprocess.run(["ssh", *SSH_OPTIONS, host, "mkdir -p ~/bin && cat > ~/bin/keep-one-backup.sh"],
                               input=(Path(__file__).with_name("keep-one-backup.sh")).read_bytes())
    if installed.returncode:
        print("Warning: the backup retention script was not updated on the server.", file=sys.stderr)
    pruned = subprocess.run(["ssh", *SSH_OPTIONS, host, f"sh -s -- {project}"],
                            input=(Path(__file__).with_name("prune-server.sh")).read_bytes())
    if pruned.returncode:
        print(f"Warning: release cleanup on the server failed for {project}.", file=sys.stderr)


def main():
    project, url = sys.argv[1:]
    for update in sys.stdin:
        local_ref, revision, remote_ref, previous = update.split()
        if remote_ref != "refs/heads/production":
            continue
        repo = PROJECTS[project][0]
        if url.removesuffix(".git") != f"https://github.com/nkorganci/{repo}":
            raise ValueError("Unexpected production remote")
        head = run("git", "rev-parse", "refs/heads/test", stdout=subprocess.PIPE).stdout.decode().strip()
        if revision != head:
            raise ValueError("Publish the tip of the local test branch")
        prepare(project, revision, previous)


if __name__ == "__main__":
    main()
