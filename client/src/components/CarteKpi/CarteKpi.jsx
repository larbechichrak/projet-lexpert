import './CarteKpi.css';

function CarteKpi({ titre, valeur, icone, couleur }) {
  return (
    <div className="carte-kpi">
      <div className={`carte-kpi-icone carte-kpi-icone-${couleur}`}>{icone}</div>
      <div>
        <p className="carte-kpi-titre">{titre}</p>
        <p className="carte-kpi-valeur">{valeur}</p>
      </div>
    </div>
  );
}

export default CarteKpi;