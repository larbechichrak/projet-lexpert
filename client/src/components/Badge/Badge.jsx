import './Badge.css';

function Badge({ texte, type }) {
  return (
    <span className={`badge badge-${type}`}>
      {texte}
    </span>
  );
}

export default Badge;