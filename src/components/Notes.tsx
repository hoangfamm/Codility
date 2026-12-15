const notes = [
  {
    title: 'Đoàn 2 người',
    body: 'Phạm Việt Hoàng & Nguyễn Thị Hiền Thảo. Tab Chi phí có chia mỗi người theo tổng / đã thanh toán.',
  },
  {
    title: 'Lịch tổng quan',
    body: '1–2/1 ở Hà Nội (Saigon Aroma). 3/1 Emerald Ninh Bình. 4/1 về Nội Bài rồi bay SGN.',
  },
  {
    title: 'Tiền gắn lịch trình',
    body: 'Mỗi địa điểm có chi phí sẽ tạo khoản tương ứng ở Chi phí (icon link). Sửa/xóa một bên sẽ đồng bộ số tiền với bên kia.',
  },
  {
    title: 'Vé máy bay chiều đi',
    body: 'VietJet VJ1138 · 1/1/2027 · SGN 09:40 → HAN 11:50 · Mã 8SAZR3 · 2 người · 2.480.762đ (đã thanh toán).',
  },
  {
    title: 'Vé máy bay chiều về',
    body: 'VietJet VJ171 · 4/1 · HAN 12:50 → SGN 15:00. Hoàng YEFJYE Eco 635.581đ · Thảo PRYESU Deluxe 1.240.381đ (đã thanh toán).',
  },
  {
    title: 'Khách sạn',
    body: 'Aroma 1.200.000đ (2 đêm) · Emerald 1.550.000đ (1 đêm) — đã thanh toán.',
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
