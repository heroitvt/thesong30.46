import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import RoomViewer from './RoomViewer'
import './style.css'

const photoFiles = import.meta.glob(
  ['../Images/{l7cw,zriq,xbgo,xhax,osv4,qo63,xe66,srjs,g5r3}*.avif', '../Images/Chụp*.png', '../Images/wc-tham-chieu.jpg'],
  { eager: true, query: '?url', import: 'default' },
)
const photo = (prefix) => Object.entries(photoFiles).find(([path]) => path.split('/').pop().startsWith(prefix))?.[1]

const views = [
  { label: 'Tổng quan', title: 'Toàn cảnh phòng', photo: 'l7cw', alt: 'Giường hồng, sofa be và bàn ăn trong phòng Deluxe', description: 'Phòng studio với khu ngủ, sofa, bàn ăn và bếp nối liền trong cùng một không gian.' },
  { label: 'Giường & sofa', title: 'Giường & sofa', photo: 'osv4', alt: 'Bàn phủ khăn với bình hoa và khay khăn tắm giữa gương lượn sóng và giường', description: 'Bàn tam giác bo cong nằm giữa gương và giường. Trên bàn có bình hoa và khay khăn tắm.' },
  { label: 'Bếp & bàn ăn', title: 'Bếp & bàn ăn', photo: 'g5r3', alt: 'Bàn ăn phủ khăn ren và bốn ghế gỗ lưng cong', description: 'Bàn ăn kê sát một đầu vào vách phía bếp, với hai ghế gỗ lưng cong mỗi bên.' },
  { label: 'Ban công', title: 'Ban công', photo: 'xbgo', alt: 'Ghế khung dây trắng có đệm hồng cạnh bàn hoa bốn cánh ngoài ban công', description: 'Ghế lòng chảo khung dây trắng có đệm hồng. Bàn trắng mặt hoa bốn cánh có kệ tròn phía dưới.' },
  { label: 'Lối vào & WC', title: 'Lối vào & WC', photo: 'xhax', alt: 'Cửa ra vào ở cuối phòng, cạnh tủ gỗ', description: 'Cửa chính nằm ngay cạnh dãy bếp. Phòng vệ sinh nằm đối diện bếp qua lối đi, theo mặt bằng Deluxe.' },
  { label: 'Bàn trang điểm', title: 'Bàn trang điểm', photo: 'xhax', alt: 'Bàn trang điểm gỗ, gương tròn và ghế đôn giữa tủ gỗ và cửa chính', description: 'Bàn gỗ nhỏ và gương tròn nằm sát mặt ngoài vách WC, giữa tủ gỗ và cửa chính.' },
  { label: 'Trong WC', title: 'Bên trong WC', photo: 'wc-tham-chieu', alt: 'Phòng vệ sinh ốp gạch be với vách tắm kính, bồn cầu, lavabo và tủ gương', description: 'Tủ gương nằm trên lavabo. Mở cánh gương để xem các ngăn chứa đồ được dựng theo mô tả.', mirrorCabinet: true },
]
const detailPhotos = [
  { photo: 'zriq', alt: 'Giường hồng và tranh bướm' },
  { photo: 'srjs', alt: 'Bếp và bàn ăn' },
  { photo: 'xbgo', alt: 'Ban công nhìn ra thành phố' },
  { photo: 'xe66', alt: 'Sofa và bàn trà' },
  { photo: 'qo63', alt: 'Đèn đứng uốn lượn giữa sofa và tủ gỗ' },
]
const plan = photo('Chụp')

function App() {
  const [view, setView] = useState(0)
  const [revision, setRevision] = useState(0)
  const [mode, setMode] = useState('photos')
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [cabinetOpen, setCabinetOpen] = useState(false)
  const current = views[view]
  const currentPhoto = selectedPhoto ?? current

  function changeView(index) {
    setView(index)
    setRevision((previous) => previous + 1)
    setMode('photos')
    setSelectedPhoto(null)
    setCabinetOpen(false)
  }

  return (
    <div className="shell">
      <header className="masthead">
        <div className="brand"><span className="monogram" aria-hidden="true">C</span><span>Châu Homestay</span></div>
        <span className="masthead-label">Không gian 3D</span>
      </header>
      <main>
        <section className="heading" aria-labelledby="page-title">
          <div><h1 id="page-title">Phòng Deluxe<span>.</span></h1>
            <p>Khám phá bố cục phòng và đối chiếu với ảnh thực tế.</p></div>
          <span className="draft"><i /> Bản dựng thử</span>
        </section>
        <div className="workbench">
          <section className="viewer" aria-label="Mô hình phòng Deluxe">
            <div className="viewport">
              <RoomViewer view={view} revision={revision} onView={changeView} cabinetOpen={cabinetOpen} />
              <span className="view-label"><i /> {current.title}</span>
              <button className="reset" type="button" onClick={() => setRevision((previous) => previous + 1)} aria-label="Đặt lại góc nhìn" title="Đặt lại góc nhìn">↺</button>
              <span className="instructions">Kéo để xoay <b>·</b> Cuộn hoặc chụm để thu phóng</span>
            </div>
            <div className="view-controls" role="group" aria-label="Chọn góc nhìn">
              {views.map(({ label }, index) => (
                <button key={label} type="button" aria-pressed={index === view} onClick={() => changeView(index)}>{label}</button>
              ))}
              {current.mirrorCabinet && (
                <button className="cabinet-action" type="button" aria-expanded={cabinetOpen} onClick={() => setCabinetOpen((open) => !open)}>
                  {cabinetOpen ? 'Đóng tủ gương' : 'Mở tủ gương'}
                </button>
              )}
            </div>
          </section>
          <aside className="reference" aria-label="Tư liệu phòng">
            <div className="reference-head">
              <h2>Tư liệu phòng</h2>
              <div className="reference-modes" role="group" aria-label="Loại tư liệu">
                <button type="button" aria-pressed={mode === 'photos'} onClick={() => setMode('photos')}>Ảnh thực tế</button>
                <button type="button" aria-pressed={mode === 'plan'} onClick={() => setMode('plan')}>Mặt bằng</button>
              </div>
            </div>
            {mode === 'photos' ? (
              <>
                <img className="reference-photo" src={photo(currentPhoto.photo)} alt={currentPhoto.alt} />
                <p className="reference-caption">{current.description}</p>
                <div className="thumbnails" role="group" aria-label="Ảnh chi tiết">
                  {detailPhotos.map((detail) => (
                    <button type="button" key={detail.photo} aria-label={detail.alt} aria-pressed={currentPhoto.photo === detail.photo} onClick={() => setSelectedPhoto(detail)}>
                      <img src={photo(detail.photo)} alt="" />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <a className="plan-link" href={plan} target="_blank" rel="noreferrer" aria-label="Mở ảnh mặt bằng ở tab mới"><img className="plan" src={plan} alt="Mặt bằng tham khảo Phòng Deluxe" /></a>
                <p className="reference-caption">Mặt bằng tham khảo của loại phòng Deluxe. Bố trí nội thất trong mô hình dựa trên ảnh chụp.</p>
              </>
            )}
            <p className="reference-note">Kích thước mô hình đang được ước lượng từ tư liệu hiện có.</p>
          </aside>
        </div>
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
