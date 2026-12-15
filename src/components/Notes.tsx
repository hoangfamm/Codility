const notes = [
  {
    title: 'Lịch tổng quan',
    body: '1–2/1 ở Hà Nội (Saigon Aroma). 3/1 đi Emerald Ninh Bình. 4/1 về Nội Bài rồi bay SGN.',
  },
  {
    title: 'Khách sạn',
    body: 'Saigon Aroma: đêm 1/1 & 2/1 (1.200.000đ). Emerald Resort Ninh Bình: đêm 3/1 (1.550.000đ), checkout sáng 4/1.',
  },
  {
    title: 'Vé máy bay chiều đi',
    body: 'VietJet VJ1138 · 1/1/2027 · SGN 09:40 → HAN 11:50 · Mã 8SAZR3 · PHAM/VIET HOANG MR, NGUYEN/THI HIEN THAO MRS · 2.480.762đ.',
  },
  {
    title: 'Vé máy bay chiều về',
    body: 'VietJet VJ171 · 4/1/2027 · HAN 12:50 → SGN 15:00. Hoàng: mã YEFJYE · Eco · 635.581đ. Thảo: mã PRYESU · VJ Deluxe · 1.240.381đ.',
  },
  {
    title: 'Gợi ý ngày Hà Nội',
    body: 'Ngày 1: Hồ Gươm, Nhà thờ Lớn, food tour. Ngày 2: Lăng Bác, Hỏa Lò, Văn Miếu, Bảo tàng Quân sự — có thể chỉnh lại bằng nút sửa trên từng card.',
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
