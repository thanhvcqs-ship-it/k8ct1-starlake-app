import { useState } from 'react'
import {
  PENTHOUSE_CONCEPTS,
  TOTAL_UNITS,
  UNIT_CATEGORIES,
  unitsForCategory,
  type UnitCategory,
} from '../data/units'

type Filter = 'All' | UnitCategory

export function UnitMixTab() {
  const [filter, setFilter] = useState<Filter>('All')
  const rows = unitsForCategory(filter)
  const rowUnits = rows.reduce((sum, u) => sum + u.count, 0)

  return (
    <div className="unit-mix">
      <div className="section-head">
        <h2 className="display">Unit Mix & Floor Areas</h2>
        <p className="lead">
          Net and gross areas per unit type, in square metres. Penthouses are bespoke residences
          on Levels 21–23F, with three interior design concepts: {PENTHOUSE_CONCEPTS.join(', ')}.
        </p>
      </div>

      <div className="filter-row" role="group" aria-label="Filter by unit category">
        {UNIT_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className={`chip${filter === c ? ' is-active' : ''}`}
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        <table className="unit-table">
          <caption>
            {rows.length} unit types · {rowUnits} units shown · {TOTAL_UNITS} units in total
          </caption>
          <thead>
            <tr>
              <th scope="col">Unit Code</th>
              <th scope="col">Tower / Stack</th>
              <th scope="col" className="num">Unit Count</th>
              <th scope="col">Floor Levels</th>
              <th scope="col" className="num">Net Area (m²)</th>
              <th scope="col" className="num">Gross Area (m²)</th>
              <th scope="col">Design Highlights</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.code}>
                <td className="code">{u.code}</td>
                <td>{u.towers}</td>
                <td className="num">{u.count}</td>
                <td>{u.levels}</td>
                <td className="num">{u.net.toFixed(2)}</td>
                <td className="num">{u.gross.toFixed(2)}</td>
                <td>{u.highlight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="note">
        Floor levels for 1BR to 4BR follow the master plan (Levels 4–20F). Share percentages from the
        brochure: 1BR ~18%, 2BR ~16%, 3BR ~51%, 4BR ~10%, Penthouse ~4%.
      </p>
    </div>
  )
}
