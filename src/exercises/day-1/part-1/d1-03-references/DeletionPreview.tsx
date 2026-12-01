import { DataTable } from '../../../../components/Panel'

const libraryMembers = [{ memberId: 101, name: 'Peter Jensen' }, { memberId: 102, name: 'Anna Hansen' }, { memberId: 103, name: 'Maria Nielsen' }]
const libraryLoans = [{ book: 'The Hobbit', memberId: 101 }, { book: 'Dune', memberId: 102 }, { book: 'Foundation', memberId: 102 }]
const products = [{ productId: 401, title: 'The Hobbit' }, { productId: 402, title: 'Dune' }]

export function LibraryDeletionPreview({ strategy }: { strategy: string }) {
  const members = strategy === 'reject' ? libraryMembers : libraryMembers.filter(m => m.memberId !== 102)
  const loans = strategy === 'delete-all' ? libraryLoans.filter(l => l.memberId !== 102)
    : strategy === 'null' ? libraryLoans.map(l => l.memberId === 102 ? { ...l, memberId: null } : l)
      : libraryLoans
  return <div className="triple-tables deletion-preview"><div><h3>Members efter handlingen</h3><DataTable headers={['MemberID','Name']} rows={members.map(m=>[m.memberId,m.name])}/></div><div><h3>Loans efter handlingen</h3><DataTable headers={['Book','MemberID']} rows={loans.map(l=>[l.book,l.memberId])}/></div></div>
}

export function CartDeletionPreview({ strategy }: { strategy: string }) {
  const initialCart = [[700, 'Forladt indkøbskurv']]
  const initialItems = [[700, 401, 1], [700, 402, 2]]
  const cart = strategy === 'reject' ? initialCart : []
  const items = strategy === 'delete-items' ? [] : strategy === 'null' ? [[null, 401, 1], [null, 402, 2]] : initialItems
  return <div className="exercise-stack deletion-preview">
    <div><h3>Før handlingen</h3><div className="triple-tables"><div><h3>Cart</h3><DataTable headers={['CartID','Status']} rows={initialCart}/></div><div><h3>CartItems</h3><DataTable headers={['CartID','ProductID','Quantity']} rows={initialItems}/></div><div><h3>Products</h3><DataTable headers={['ProductID','Title']} rows={products.map(product=>[product.productId,product.title])}/></div></div></div>
    {strategy && <div><h3>Efter handlingen</h3><div className="triple-tables"><div><h3>Cart</h3><DataTable headers={['CartID','Status']} rows={cart}/></div><div><h3>CartItems</h3><DataTable headers={['CartID','ProductID','Quantity']} rows={items}/></div><div><h3>Products · bevares</h3><DataTable headers={['ProductID','Title']} rows={products.map(product=>[product.productId,product.title])}/></div></div></div>}
  </div>
}
