import { Link } from 'react-router-dom';
import { formatRupiah } from '../../../utils/formatRupiah';

export default function FieldCard({ lapangan: l, query = '' }) {
  return (
    <div className="card field-card">
      <div className="photo-ph">Foto {l.nama}</div>
      <div className="field-card-body">
        <h4>{l.nama}</h4>
        <small className="muted">{l.jenis} · Tersedia</small>
        <div className="between">
          <strong>
            {l.hargaMulai ? `Mulai ${formatRupiah(l.hargaMulai)} / jam` : 'Tarif belum diatur'}
          </strong>
          <Link className="btn btn-sm" to={`/penyewa/lapangan/${l.id}${query}`}>Lihat detail</Link>
        </div>
      </div>
    </div>
  );
}