export const cafe = {
  pin: [28.5425, 77.1566],
  phone: "",
  name: "DLF Promenade, Nelson Mandela Marg, Vasant Kunj, New Delhi 110070 · sample café",
};
export function distance(pin) {
  if (
    !Array.isArray(pin) ||
    pin.length !== 2 ||
    !pin.every(Number.isFinite) ||
    Math.abs(pin[0]) > 90 ||
    Math.abs(pin[1]) > 180
  )
    return Infinity;
  const [a, b] = cafe.pin,
    r = Math.PI / 180;
  return (
    12742 *
    Math.asin(
      Math.sqrt(
        Math.sin(((pin[0] - a) * r) / 2) ** 2 +
          Math.cos(a * r) *
            Math.cos(pin[0] * r) *
            Math.sin(((pin[1] - b) * r) / 2) ** 2,
      ),
    )
  );
}
export function shipping(net, km) {
  if (km > 10 || !Number.isFinite(km)) throw Error("Outside delivery radius");
  return net > 100000 ? 0 : 4900;
}
