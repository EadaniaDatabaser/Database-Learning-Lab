export type Column = {
  name: string
  type: string
  pk?: boolean
  fk?: boolean
  unique?: boolean
  notNull?: boolean
  reference?: string
}

export type RelationalTable = {
  name: string
  columns: Column[]
  rows: string[][]
}

export type LogicalModel = {
  tables: RelationalTable[]
  selectedDesigns: Record<string, string>
  appliedDesigns: Record<string, string>
  verifiedOperations: string[]
}

export const ENTITY_TABLES = [
  { name: 'Artist', columns: ['ArtistID', 'Name', 'Country', 'FormationYear'] },
  { name: 'Stage', columns: ['StageID', 'Name', 'Capacity'] },
  { name: 'Concert', columns: ['ConcertID', 'Date', 'StartTime', 'EndTime'] },
  { name: 'Volunteer', columns: ['VolunteerID', 'Name', 'Email'] },
] as const

export const EMPTY_LOGICAL_MODEL: LogicalModel = { tables: [], selectedDesigns: {}, appliedDesigns: {}, verifiedOperations: [] }
const STORAGE_KEY = 'database-learning-lab:logical-model:v2'

export function readLogicalModel(): LogicalModel {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_LOGICAL_MODEL
    const value = JSON.parse(raw) as Partial<LogicalModel>
    if (!Array.isArray(value.tables)) return EMPTY_LOGICAL_MODEL
    return {
      tables: value.tables,
      selectedDesigns: value.selectedDesigns && typeof value.selectedDesigns === 'object' ? value.selectedDesigns : {},
      appliedDesigns: value.appliedDesigns && typeof value.appliedDesigns === 'object' ? value.appliedDesigns : {},
      verifiedOperations: Array.isArray(value.verifiedOperations) ? value.verifiedOperations : [],
    }
  } catch { return EMPTY_LOGICAL_MODEL }
}

export function writeLogicalModel(model: LogicalModel) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(model)) } catch { /* Storage can be disabled or full. */ }
}

export function addTable(model: LogicalModel, name: string): LogicalModel {
  if (model.tables.some(table => table.name === name)) return model
  return { ...model, tables: [...model.tables, { name, columns: [], rows: [] }] }
}

export function removeTable(model: LogicalModel, name: string): LogicalModel {
  return { ...model, tables: model.tables.filter(item => item.name !== name) }
}

export function addColumn(model: LogicalModel, tableName: string, columnName: string, type = ''): LogicalModel {
  return updateTable(model, tableName, table => table.columns.some(column => column.name === columnName)
    ? table
    : { ...table, columns: [...table.columns, { name: columnName, type }] })
}

export function removeColumn(model: LogicalModel, tableName: string, columnName: string): LogicalModel {
  return updateTable(model, tableName, table => ({ ...table, columns: table.columns.filter(column => column.name !== columnName) }))
}

export function ensureTable(model: LogicalModel, name: string, columns: Column[] = [], rows: string[][] = []): LogicalModel {
  const found = table(model, name)
  if (!found) return { ...model, tables: [...model.tables, { name, columns, rows }] }
  return updateTable(model, name, current => ({ ...current, columns: [...current.columns, ...columns.filter(column => !current.columns.some(existing => existing.name === column.name))], rows: current.rows.length ? current.rows : rows }))
}

export function setColumnType(model: LogicalModel, tableName: string, columnName: string, type: string): LogicalModel {
  return updateTable(model, tableName, table => ({ ...table, columns: table.columns.map(column => column.name === columnName ? { ...column, type } : column) }))
}

export function setColumnFlags(model: LogicalModel, tableName: string, columnName: string, flags: Partial<Column>): LogicalModel {
  return updateTable(model, tableName, table => ({ ...table, columns: table.columns.map(column => column.name === columnName ? { ...column, ...flags } : column) }))
}

export function setTableRows(model: LogicalModel, tableName: string, rows: string[][]): LogicalModel {
  return updateTable(model, tableName, table => ({ ...table, rows }))
}

export function chooseDesign(model: LogicalModel, key: string, choice: string): LogicalModel {
  return { ...model, selectedDesigns: { ...model.selectedDesigns, [key]: choice } }
}

export function markDesignApplied(model: LogicalModel, key: string, choice: string): LogicalModel {
  return { ...model, appliedDesigns: { ...model.appliedDesigns, [key]: choice } }
}

export function markOperation(model: LogicalModel, id: string): LogicalModel {
  return model.verifiedOperations.includes(id) ? model : { ...model, verifiedOperations: [...model.verifiedOperations, id] }
}

export function table(model: LogicalModel, name: string) { return model.tables.find(item => item.name === name) }

function updateTable(model: LogicalModel, name: string, update: (table: RelationalTable) => RelationalTable): LogicalModel {
  return { ...model, tables: model.tables.map(item => item.name === name ? update(item) : item) }
}

export function inferType(name: string) {
  if (/ID$|Year$|Capacity$|HouseNumber$/.test(name)) return 'Integer'
  if (name === 'Date') return 'Date'
  if (/Time$/.test(name)) return 'Time'
  if (name === 'Fee') return 'Decimal'
  return 'String'
}

export function hasColumn(model: LogicalModel, tableName: string, columnName: string) {
  return Boolean(table(model, tableName)?.columns.some(column => column.name === columnName))
}

export function isPrimaryKey(model: LogicalModel, tableName: string, columnName: string) {
  return Boolean(table(model, tableName)?.columns.find(column => column.name === columnName)?.pk)
}

export function isForeignKey(model: LogicalModel, tableName: string, columnName: string, reference: string) {
  const column = table(model, tableName)?.columns.find(item => item.name === columnName)
  return Boolean(column?.fk && column.reference === reference)
}

const operationConstraints: Record<string, string | null> = {
  'missing-stage': 'fk',
  'no-stage': 'notnull',
  'same-genre': 'pk',
  'two-manages': 'unique',
  'duplicate-email': 'unique',
  'no-email': 'notnull',
  'multi-stage': null,
  'unused-artist': null,
}

export function operationIsRejected(operationId: string, enabledConstraints: string[]) {
  const requiredConstraint = operationConstraints[operationId]
  return requiredConstraint !== null && requiredConstraint !== undefined && enabledConstraints.includes(requiredConstraint)
}

export function junctionKeysAreValid(model: LogicalModel, tableName: string, references: Record<string, string>, keyColumns = Object.keys(references)) {
  const junction = table(model, tableName)
  if (!junction || junction.columns.length < 2) return false
  const primaryKeys = junction.columns.filter(column => column.pk).map(column => column.name)
  if (primaryKeys.length !== keyColumns.length || !keyColumns.every(name => primaryKeys.includes(name))) return false
  return junction.columns.every(column => references[column.name]
    ? column.fk && column.reference === references[column.name]
    : !column.fk)
}
