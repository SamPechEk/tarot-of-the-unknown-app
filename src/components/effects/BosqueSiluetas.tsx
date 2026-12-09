/** Troncos y bifurcaciones vectoriales: tres planos, sin archivos ni filtros externos. */
const tronco =
  'M-42 0 C-24-150-32-270-8-390 L-82-495-165-545-193-612-154-570-79-543-101-634-83-599-50-550-12-510-4-636-47-707-101-741-59-730-16-692-8-770 8-850 17-751 14-663 71-723 138-741 90-710 48-665 21-614 24-510 77-551 103-619 151-646 121-608 111-552 177-594 210-600 160-566 104-513 49-461 16-391 C30-252 18-106 52 0 Z'
const rama =
  'M-24 0 C-8-174-25-280-4-420 L-63-492-121-504-172-563-114-534-57-531-79-596-52-559-11-513-1-655-41-707-65-777-27-732 6-704 14-850 26-744 21-664 74-700 121-759 96-692 46-647 19-593 22-475 97-537 150-558 102-517 48-446 18-401 C32-242 18-126 34 0 Z'
const planos = [
  {
    nombre: 'lejano',
    arboles: [
      [-10, 830, 0.45],
      [145, 720, 0.36],
      [285, 640, 0.34],
      [405, 620, 0.32],
      [595, 640, 0.32],
      [730, 700, 0.36],
      [870, 780, 0.4],
      [1010, 850, 0.5],
    ],
  },
  {
    nombre: 'medio',
    arboles: [
      [30, 1050, 0.85],
      [190, 780, 0.58],
      [810, 800, 0.58],
      [975, 1030, 0.88],
    ],
  },
  {
    nombre: 'cercano',
    arboles: [
      [-25, 1170, 1.35],
      [1030, 1200, 1.4],
    ],
  },
]
export default function BosqueSiluetas() {
  return (
    <div className="forest-trees">
      {planos.map(({ nombre, arboles }, plano) => (
        <svg
          key={nombre}
          className={`forest-layer forest-layer--${nombre}`}
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          focusable="false"
        >
          {plano === 0 && (
            <defs>
              <path id="bosque-tronco" d={tronco} />
              <path id="bosque-rama" d={rama} />
            </defs>
          )}
          {arboles.map(([x, altura, ancho], i) => (
            <use
              key={i}
              href={i % 2 ? '#bosque-rama' : '#bosque-tronco'}
              transform={`translate(${x} 1080) scale(${ancho} ${altura / 850})`}
            />
          ))}
          <path d="M0 970 Q160 920 350 975 T700 970 T1000 930 V1080 H0Z" />
        </svg>
      ))}
    </div>
  )
}
