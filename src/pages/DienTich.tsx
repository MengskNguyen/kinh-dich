const volumes = [
  { name: 'Bát Quái', description: 'Tám quẻ đơn: tượng, tính và phương vị' },
  {
    name: 'Lục Thập Tứ Quái',
    description: 'Sáu mươi tư quẻ kép, quẻ từ và hào từ',
  },
  { name: 'Ngũ Hành', description: 'Năm hành và quan hệ sinh khắc' },
]

function DienTich() {
  return (
    <>
      <p>Các quyển dự kiến, nội dung sẽ được bổ sung sau.</p>
      <dl className="volumes">
        {volumes.map(({ name, description }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

export default DienTich
