import { useState, useCallback, useEffect } from 'react'
import { api } from './services/api.js'
import { calculateTotalPoints } from './core/blueprint.js'
import useRealtime from './hooks/useRealtime.js'
import ActionBar from './components/ActionBar.jsx'
import BlueprintTable from './components/BlueprintTable.jsx'
import Canvas from './components/Canvas.jsx'

export default function App() {
  const [tech, setTech] = useState('socketio')
  const [author, setAuthor] = useState('juan')
  const [name, setName] = useState('')
  const [points, setPoints] = useState([])
  const [blueprintsList, setBlueprintsList] = useState([])
  const [loadingList, setLoadingList] = useState(false)
  const [saving, setSaving] = useState(false)

  const onPointsReceived = useCallback((incoming) => {
    setPoints(prev => [...prev, ...incoming])
  }, [])

  const fetchList = useCallback(async () => {
    if (!author) return
    setLoadingList(true)
    try {
      const list = await api.listByAuthor(author)
      setBlueprintsList(list)
    } catch (e) { console.error('Error fetching list', e) }
    finally { setLoadingList(false) }
  }, [author])

  useEffect(() => { fetchList() }, [fetchList])

  const onBlueprintDeleted = useCallback(({ name: deletedName }) => {
    if (name === deletedName) {
      setPoints([])
      setName('')
    }
    fetchList()
  }, [name, fetchList])

  const { connStatus, sendPoint } = useRealtime({
    tech, author, name, onPointsReceived, onBlueprintDeleted,
  })

  function loadBlueprint(authorName, bpName) {
    setName(bpName)
    api.getBlueprint(authorName, bpName)
      .then(bp => { if (bp) setPoints(bp.points) })
      .catch(e => console.error('Error loading blueprint', e))
  }

  async function handleCreate() {
    if (!author || !name) return
    setSaving(true)
    try {
      await api.createBlueprint(author, name)
      setPoints([])
      fetchList()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  async function handleSave() {
    if (!author || !name) return
    setSaving(true)
    try {
      await api.saveBlueprint(author, name, points)
      fetchList()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  async function handleDelete() {
    if (!author || !name) return
    setSaving(true)
    try {
      await api.deleteBlueprint(author, name)
      setPoints([])
      setName('')
      fetchList()
    } catch (e) { alert(e.message) }
    finally { setSaving(false) }
  }

  function handleCanvasClick(point) {
    setPoints(prev => [...prev, point])
    sendPoint(point)
  }

  const totalPoints = calculateTotalPoints(blueprintsList)

  return (
    <div style={{ fontFamily: 'Inter, system-ui', padding: 16, maxWidth: 1000 }}>
      <h2>BluePrints RT</h2>

      <ActionBar
        tech={tech} onTechChange={setTech}
        author={author} onAuthorChange={setAuthor}
        name={name} onNameChange={setName}
        connStatus={connStatus}
        onCreate={handleCreate}
        onSave={handleSave}
        onDelete={handleDelete}
        saving={saving}
      />

      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <div>
          {loadingList ? (
            <p style={{ opacity: 0.6 }}>Cargando planos...</p>
          ) : (
            <BlueprintTable
              blueprints={blueprintsList}
              author={author}
              selectedName={name}
              onSelect={loadBlueprint}
            />
          )}
          <p style={{ fontWeight: 'bold', fontSize: 14, marginTop: 8 }}>
            Total: {totalPoints} puntos
          </p>
        </div>
        <Canvas points={points} onCanvasClick={handleCanvasClick} />
      </div>

      <p style={{ opacity: 0.7, marginTop: 8, fontSize: 14 }}>
        Tip: abre 2 pestañas, selecciona Socket.IO o STOMP y dibuja para ver la colaboración en vivo.
      </p>
    </div>
  )
}
