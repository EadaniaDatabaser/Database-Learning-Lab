import type { ExerciseId } from '../curriculum'
import { Persistence } from '../exercises/day-1/part-1/d1-01-persistence/Persistence'
import { Redundancy } from '../exercises/day-1/part-1/d1-02-redundancy/Redundancy'
import { References } from '../exercises/day-1/part-1/d1-03-references/References'
import { Queries } from '../exercises/day-1/part-1/d1-04-queries/Queries'
import { Transactions } from '../exercises/day-1/part-1/d1-05-transactions/Transactions'

export function Exercise({ exercise, scenario, isComplete, onComplete, onReset }: { exercise: ExerciseId; scenario: string; isComplete: boolean; onComplete: () => void; onReset: () => void }) {
  const props = { scenario, isComplete, onComplete, onReset }
  switch (exercise) {
    case 'd1-01': return <Persistence {...props}/>
    case 'd1-02': return <Redundancy {...props}/>
    case 'd1-03': return <References {...props}/>
    case 'd1-04': return <Queries {...props}/>
    case 'd1-05': return <Transactions {...props}/>
  }
}
