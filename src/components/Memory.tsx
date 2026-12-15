const memories = [
  {
    title: 'Tràng An lúc sáng sớm',
    caption: 'Thuyền len qua hang đá — nhớ mang áo mưa mỏng',
    tone: 'mist',
  },
  {
    title: '500 bậc Hang Múa',
    caption: 'View cánh đồng lúa + núi đá vôi lúc golden hour',
    tone: 'gold',
  },
  {
    title: 'Đêm tại Emerald',
    caption: 'Đêm cuối chill resort trước ngày bay về',
    tone: 'emerald',
  },
]

export function Memory() {
  return (
    <section className="panel memory">
      <p className="panel-kicker">Kỷ niệm sắp tới</p>
      <h2 className="panel-title">Spot nên chụp</h2>
      <ul className="memory-grid">
        {memories.map((item) => (
          <li key={item.title} className={`memory-card tone-${item.tone}`}>
            <h3>{item.title}</h3>
            <p>{item.caption}</p>
          </li>
        ))}
      </ul>
      <p className="panel-hint">
        Tab Memory sẽ lưu ảnh sau chuyến — hiện đang là gợi ý trước khi đi.
      </p>
    </section>
  )
}
