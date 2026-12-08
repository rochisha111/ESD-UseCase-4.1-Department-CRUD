// Shows how full a department is: filled share of its capacity.
export default function Occupancy({ count, capacity }) {
  const used = Number(count)
  const pct = Math.min(100, Math.round((used / capacity) * 100))
  const full = used >= capacity
  return (
    <div className="occ" title={`${used} of ${capacity} seats filled`}>
      <div className="occ-track" role="img" aria-label={`${used} of ${capacity} filled`}>
        <div className={'occ-fill' + (full ? ' occ-full' : '')} style={{ width: pct + '%' }} />
      </div>
      <span className="occ-text">
        {used} of {capacity}
        {full ? ' (full)' : ''}
      </span>
    </div>
  )
}
