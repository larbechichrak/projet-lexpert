import Badge from '../Badge/Badge';
import './Tableau.css';

function Tableau({ colonnes, lignes }) {
  return (
    <table className="tableau">
      <colgroup>
        {colonnes.map((colonne) => (
          <col key={colonne.cle} style={{ width: colonne.largeur || 'auto' }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {colonnes.map((colonne) => (
            <th key={colonne.cle}>{colonne.titre}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {lignes.map((ligne) => (
          <tr key={ligne.id}>
            {colonnes.map((colonne) => (
              <td key={colonne.cle}>
                {colonne.cle === 'statut' ? (
                  <Badge texte={ligne.statutTexte} type={ligne.statutType} />
                ) : colonne.cle === 'nom' && ligne.icone ? (
                  <span className="tableau-cellule-icone">
                    <span className="tableau-icone">{ligne.icone}</span>
                    {ligne[colonne.cle]}
                  </span>
                ) : (
                  ligne[colonne.cle]
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default Tableau;