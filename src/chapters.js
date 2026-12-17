// Angles are in degrees. Locations use positive east longitude and north latitude.
export const chapters = {
  overview: [{ title: 'Lunar Atlas', pose: [-23, 4, 99, 33] }],
  surface: [
    {
      title: 'Near side', caption: 'Facing Earth', choice: 'Near side', pose: [0, -4, 39, 22],
      text: 'The dark patches are ancient lava plains. Early astronomers mistook them for seas and gave them names like the Sea of Tranquility.',
    },
    {
      title: 'Far side', caption: 'Beyond Earth’s view', choice: 'Far side', pose: [180, 2, 55, 23],
      text: 'Bright, cratered highlands cover most of this hemisphere. It gets its share of sunlight, even though it always faces away from Earth.',
    },
  ],
  phases: [
    ['New moon', 'The Moon passes between Earth and the Sun. Its sunlit half faces away from us, leaving the near side almost invisible.'],
    ['Waxing crescent', 'A thin arc of light appears in the western sky after sunset. Sunlight reflected from Earth can reveal the rest of the disk.'],
    ['First quarter', 'A quarter of the way through the lunar month, half of the Moon’s visible face catches the light. Look for it around midday and into the evening.'],
    ['Waxing gibbous', 'The bright side grows each night. Along the line between day and night, the low Sun casts long shadows across crater floors.'],
    ['Full moon', 'Earth sits roughly between the Moon and the Sun. With the near side fully lit, the dark lava plains stand out against the highlands.'],
    ['Waning gibbous', 'Sunset moves across the near side. The Moon rises later each evening and often stays in the sky well into the morning.'],
    ['Last quarter', 'The other half of the disk now catches the sunlight. The Moon rises around midnight and sets around noon.'],
    ['Waning crescent', 'A narrow crescent hangs in the eastern sky before sunrise. In a few days the cycle will begin again.'],
  ].map(([title, text], i) => ({
    title, text, choice: title, caption: 'Lunar cycle  /  ' + Math.round(50 - 50 * Math.cos(i * Math.PI / 4)) + '% illuminated',
    pose: [0, 0, 180 - i * 45, 0],
  })),
  landings: [
    [11, 23.473, .674, '20 July 1969', 'Sea of Tranquility', 'Neil Armstrong and Buzz Aldrin stepped onto a plain of volcanic rock. Their footprints marked the first human landing on the Moon.'],
    [12, -23.422, -3.013, '19 November 1969', 'Ocean of Storms', 'Pete Conrad and Alan Bean landed within walking distance of Surveyor 3, a robotic spacecraft that had arrived two years earlier.'],
    [14, -17.472, -3.646, '5 February 1971', 'Fra Mauro', 'Alan Shepard and Edgar Mitchell walked toward Cone Crater to collect rocks thrown out by the impact that formed the Imbrium basin.'],
    [15, 3.633, 26.132, '30 July 1971', 'Hadley–Apennine', 'David Scott and James Irwin took the first lunar rover for a drive between the Apennine Mountains and the winding Hadley Rille.'],
    [16, 15.499, -8.976, '21 April 1972', 'Descartes Highlands', 'John Young and Charles Duke explored the bright highlands, collecting fragments of ancient crust broken apart by impacts.'],
    [17, 30.772, 20.191, '11 December 1972', 'Taurus–Littrow', 'In a valley between steep mountains, Gene Cernan and Harrison Schmitt found orange soil made of tiny beads of volcanic glass.'],
  ].map(([number, lon, lat, date, place, text]) => ({
    title: 'Apollo ' + number, choice: number, caption: date, text, place, pose: [lon, lat, 37, 20],
  })),
}
