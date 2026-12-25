const paths = {
  feather:
    'M20 4c-7 0-13 4-14 12l-2 4M6 16c7 1 12-3 14-12M7 14l7-5M10 15l5-3',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3.5V7M16 3.5V7M8 14h2M14 14h2M8 17h2',
  clock: 'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M12 7.5V12l3 2',
  reset: 'M19 12a7 7 0 1 1-2.5-5.4M17 3v4h-4',
  arrow: 'M4 12h16M14 6.5l6 5.5-6 5.5',
  book: 'M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2zM12 6.5v14M6 8.5c1.5 0 2.5.2 3.5.6M6 12c1.5 0 2.5.2 3.5.6M18 8.5c-1.5 0-2.5.2-3.5.6M18 12c-1.5 0-2.5.2-3.5.6',
  cycle:
    'M12 3.5a8.5 8.5 0 1 0 0 17a8.5 8.5 0 1 0 0-17M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 3.5V9M12 15v5.5M3.5 12H9M15 12h5.5',
  plus: 'M12 6v12M6 12h12',
  minus: 'M6 12h12',
  'panel-hide': 'M4 5h16v14H4zM10 5v14M17 9l-3 3 3 3',
  'panel-show': 'M4 5h16v14H4zM10 5v14M14 9l3 3-3 3',
}

export type IconName = keyof typeof paths

function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}

export default Icon
