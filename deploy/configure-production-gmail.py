"""Configure Ivme Gmail from a visible local terminal without echoing the app password."""

from getpass import GetPassWarning, getpass
import re
import warnings
from release import host_alias, server, ssh


SENDER = "info.academic.prep@gmail.com"
REMOTE = r"""
import fcntl
import os
from pathlib import Path
import smtplib
import ssl
import tempfile

try:
    with smtplib.SMTP('smtp.gmail.com', 587, timeout=15) as smtp:
        smtp.starttls(context=ssl.create_default_context())
        smtp.login(sender, password)
except smtplib.SMTPAuthenticationError as error:
    raise SystemExit(f'Gmail rejected the app password (SMTP {error.smtp_code}). Settings were not saved.')
except (OSError, smtplib.SMTPException):
    raise SystemExit('Could not establish a secure connection to Gmail. Settings were not saved.')

root = Path('/srv/ivme')
config = root / 'config/app.env'
settings = {
    'YKS_EPOSTA_SAGLAYICI': 'gmail',
    'YKS_GMAIL_UYGULAMA_SIFRESI': password,
    'YKS_KAYIT_BILDIRIM_GONDEREN': sender,
    'YKS_KAYIT_BILDIRIM_ALICI': sender,
    'YKS_KAYIT_BILDIRIM_ETKIN': 'true',
    'YKS_KAYIT_BILDIRIM_YONETIM_ADRESI': 'https://net.ivme.dev/yonetim',
}
with (root / 'release.lock').open('a+') as lock:
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        raise SystemExit('A release is in progress. Settings were not saved.')
    existing = config.read_text(encoding='utf-8').splitlines()
    retained = [line for line in existing if line.partition('=')[0].strip() not in settings]
    with tempfile.NamedTemporaryFile(mode='w', dir=config.parent, prefix='.app.env.',
                                     encoding='utf-8', delete=False) as output:
        pending = Path(output.name)
        try:
            output.write('\n'.join(retained + [f'{key}={value}' for key, value in settings.items()]) + '\n')
            output.flush()
            os.fsync(output.fileno())
            os.replace(pending, config)
        finally:
            pending.unlink(missing_ok=True)
print('Gmail authentication succeeded. Ivme mail settings saved.')
"""


def main():
    with warnings.catch_warnings():
        warnings.simplefilter("error", GetPassWarning)
        try:
            password = "".join(getpass(f"{SENDER} uygulama şifresi (gizli): ").split())
        except GetPassWarning:
            raise SystemExit("Gizli giriş için Windows Terminal'de çalıştır.") from None
    if not re.fullmatch(r"[a-zA-Z]{16}", password):
        raise SystemExit("Google'ın verdiği 16 harfli uygulama şifresini gir.")
    host = host_alias()
    ssh(host, "python3 -", input=(f"sender = {SENDER!r}\npassword = {password!r}\n" + REMOTE).encode())
    server(host, "check-mail")


if __name__ == "__main__":
    main()
