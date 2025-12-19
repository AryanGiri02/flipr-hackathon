import React from 'react';

const ResultsTable = ({ matches, onBook }) => {
  if (matches.length === 0) return null;

  return (
    <div className="results">
      <h2>🏆 Optimization Results</h2>
      <table>
        <thead>
          <tr>
            <th>Score</th>
            <th>Truck ID</th>
            <th>Type</th>
            <th>Reason</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {matches.map((match, index) => (
            <tr key={index}>
              <td><strong>{match.total_score ? match.total_score.toFixed(1) : 0}%</strong></td>
              <td>{match.truck.plate_number}</td>
              <td>{match.truck.fuel_type}</td>
              <td style={{ fontSize: '0.9em', color: '#ccc' }}>{match.match_reason}</td>
              <td>
                <button
                  className="btn-book"
                  onClick={() => onBook(match)}
                  style={{ backgroundColor: '#10b981', padding: '8px 15px', fontSize: '0.9em' }}
                >
                  Book Now
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ResultsTable;