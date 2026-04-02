export default function Badge({ status }) {
  const styles = {
    paid: 'bg-green-500/20 text-green-400 border border-green-500/30',
    unpaid: 'bg-red-500/20 text-red-400 border border-red-500/30',
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase ${styles[status] || styles.unpaid}`}>
      {status}
    </span>
  );
}
