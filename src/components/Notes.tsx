const notes = [
  {
    title: 'Khách sạn',
    body: '1–3/1 ở Saigon Aroma (1.200.000đ · 2 đêm). Chiều 3/1 chuyển Emerald Resort (1.550.000đ · 1 đêm), checkout sáng 4/1.',
  },
  {
    title: 'Vé máy bay chiều đi',
    body: 'VietJet VJ1138 · 1/1/2027 · SGN 09:40 → HAN 11:50 · Mã đặt chỗ 8SAZR3 · Hạng VJ Deluxe · Hành khách: PHAM/VIET HOANG MR, NGUYEN/THI HIEN THAO MRS · 2.480.762đ.',
  },
  {
    title: 'Vé máy bay chiều về',
    body: 'VietJet VJ171 · 4/1/2027 · HAN 12:50 → SGN 15:00 · Mã đặt chỗ YEFJYE · Hạng Eco · Hành khách: PHAM/VIET HOANG MR · 635.581đ.',
  },
  {
    title: 'Di chuyển tại Ninh Bình',
    body: 'Nên thuê xe riêng cả chuyến cho linh hoạt Tam Cốc – Tràng An – Bái Đính. Đi thuyền thì mang tiền mặt lẻ.',
  },
  {
    title: 'Mang theo',
    body: 'Giày leo Hang Múa, áo chống nắng, áo mưa mỏng, sạc dự phòng, thuốc say tàu nếu cần.',
  },
]

export function Notes() {
  return (
    <section className="panel notes">
      <p className="panel-kicker">Ghi chú trip</p>
      <h2 className="panel-title">Việc cần nhớ</h2>
      <ul className="notes-list">
        {notes.map((note) => (
          <li key={note.title} className="note-card">
            <h3>{note.title}</h3>
            <p>{note.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
