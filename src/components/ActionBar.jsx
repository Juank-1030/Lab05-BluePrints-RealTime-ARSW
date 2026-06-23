const statusColor = { connected: '#4caf50', disconnected: '#f44336', error: '#ff9800' }
const techLabel = { none: 'RT desactivado', socketio: 'Socket.IO', stomp: 'STOMP' }

export default function ActionBar({
  tech, onTechChange,
  author, onAuthorChange,
  name, onNameChange,
  connStatus,
  onCreate, onSave, onDelete,
  saving,
}) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12, flexWrap: 'wrap' }}>
      <label>Tecnología:</label>
      <select value={tech} onChange={e => onTechChange(e.target.value)}>
        <option value="none">None</option>
        <option value="socketio">Socket.IO</option>
        <option value="stomp">STOMP</option>
      </select>

      <span
        style={{
          display: 'inline-block',
          width: 10, height: 10,
          borderRadius: '50%',
          backgroundColor: tech === 'none' ? '#999' : (statusColor[connStatus] ?? '#999'),
        }}
        title={tech === 'none' ? 'RT desactivado' : `${techLabel[tech]}: ${connStatus}`}
      />
      <span style={{ fontSize: 12, opacity: 0.7 }}>
        {tech === 'none' ? 'desactivado' : connStatus}
      </span>

      <label>Autor:</label>
      <input value={author} onChange={e => onAuthorChange(e.target.value)} placeholder="autor" style={{ width: 100 }} />

      <label>Plano:</label>
      <input value={name} onChange={e => onNameChange(e.target.value)} placeholder="nombre-plano" style={{ width: 120 }} />

      <button onClick={onCreate} disabled={saving}>Create</button>
      <button onClick={onSave} disabled={saving}>Save</button>
      <button onClick={onDelete} disabled={saving}>Delete</button>
    </div>
  )
}
