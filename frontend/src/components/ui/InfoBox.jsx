export default function InfoBox({
  title,
  children,
  type = 'info',
}) {
  return (
    <div className={`info-box info-box-${type}`}>
      {title && <h4>{title}</h4>}
      <div>{children}</div>
    </div>
  );
}