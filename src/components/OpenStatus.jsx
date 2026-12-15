import { getOpenStatus } from '../utils/hours';
export default function OpenStatus({ cafe, now }) {
  const status = getOpenStatus(cafe.hours, now);
  return (
    <span className={`status ${status.state}`}>
      <span aria-hidden="true" />
      {status.label}
    </span>
  );
}
