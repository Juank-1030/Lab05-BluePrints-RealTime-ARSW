export default function BlueprintTable({ blueprints, author, selectedName, onSelect }) {
  return (
    <div style={{ minWidth: 260 }}>
      <h4 style={{ margin: '0 0 4px 0' }}>Planos de {author}</h4>
      {blueprints.length === 0 ? (
        <p style={{ opacity: 0.6, fontSize: 14 }}>Sin planos</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid #ccc' }}>
              <th style={{ padding: '4px 8px' }}>Nombre</th>
              <th style={{ padding: '4px 8px' }}>Puntos</th>
            </tr>
          </thead>
          <tbody>
            {blueprints.map(bp => (
              <tr
                key={bp.name}
                onClick={() => onSelect(bp.author, bp.name)}
                style={{
                  cursor: 'pointer',
                  background: bp.name === selectedName ? '#e3f2fd' : 'transparent',
                  borderBottom: '1px solid #eee',
                }}
              >
                <td style={{ padding: '4px 8px' }}>{bp.name}</td>
                <td style={{ padding: '4px 8px' }}>{bp.totalPoints ?? bp.points.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
