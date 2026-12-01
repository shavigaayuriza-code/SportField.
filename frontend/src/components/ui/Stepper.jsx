export default function Stepper({ steps = [], current = 1 }) {
  return (
    <div className="stepper">
      {steps.map((step, index) => {
        const nomor = index + 1;
        const selesai = nomor < current;
        const aktif = nomor === current;

        return (
          <div
            className={`stepper-item ${
              aktif ? 'active' : selesai ? 'completed' : ''
            }`}
            key={step}
          >
            <span className="stepper-number">
              {selesai ? '✓' : nomor}
            </span>

            <span className="stepper-label">{step}</span>
          </div>
        );
      })}
    </div>
  );
}