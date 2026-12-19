// Incoming and outgoing actors share one landscape, one weather system
// and one pixel grid. Only their individual action clocks overlap.
export function casts(name, clock, variant) {
  const groups = [];
  const prev = variant?.previous;
  if (prev) {
    const age = (clock - prev.start) * prev.rate;
    if (age >= 0 && age < 15) groups.push({ name: prev.name, u: age });
  }
  groups.push({ name, u: variant?.age ?? clock % 15 });
  return groups;
}
