export function range(label, min, max, step, initial) {
  return { label, min, max, step, initial };
}

export function options(label, choices) {
  return { label, choices, initial: 0 };
}
