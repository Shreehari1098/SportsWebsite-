import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../components/TeamsList.css";

const API_BASE_URL = import.meta.env.VITE_API_URL 

export default function TeamsList() {
  const { event_name } = useParams();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [bracket, setBracket] = useState(null);
  const [loading, setLoading] = useState({
    teams: true,
    fixture: true,
    generating: false
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!event_name) {
      setError("⚠️ Event name is missing!");
      setLoading({ teams: false, fixture: false, generating: false });
      return;
    }

    const fetchTeams = async () => {
      try {
        setLoading(prev => ({ ...prev, teams: true }));
        setError("");
        
        const response = await axios.get(
          `${API_BASE_URL}/events/${encodeURIComponent(event_name)}/teams`
        );

        if (response.data?.length > 0) {
          setTeams(response.data.map((team) => team.team_name));
        } else {
          setError("⚠️ No teams found for this event.");
        }
      } catch (err) {
        console.error("❌ Error fetching teams:", err);
        setError(err.response?.data?.error || "❌ Failed to fetch teams. Please try again.");
      } finally {
        setLoading(prev => ({ ...prev, teams: false }));
      }
    };

    const fetchFixture = async () => {
      try {
        setLoading(prev => ({ ...prev, fixture: true }));
        
        const response = await axios.get(
          `${API_BASE_URL}/events/${encodeURIComponent(event_name)}/fixture`
        );
        
        if (response.data?.length > 0) {
          // Group matches by round
          const groupedByRound = response.data.reduce((acc, match) => {
            const round = match.round;
            if (!acc[round]) acc[round] = [];
            acc[round].push(match);
            return acc;
          }, {});

          // Convert to array sorted by round number
          const formattedBracket = Object.keys(groupedByRound)
            .sort((a, b) => a - b)
            .map(round => groupedByRound[round]);

          setBracket(formattedBracket);
        } else {
          setBracket(null);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setBracket(null);
        } else {
          console.error("❌ Error fetching fixture:", err);
          setError(err.response?.data?.error || "❌ Failed to load fixture.");
        }
      } finally {
        setLoading(prev => ({ ...prev, fixture: false }));
      }
    };

    fetchTeams();
    fetchFixture();
  }, [event_name]);

  const generateFixture = async () => {
    if (teams.length < 2) {
      setError("⚠️ At least two teams are required to generate a fixture.");
      return;
    }
  
    try {
      setLoading(prev => ({ ...prev, generating: true }));
      setError("");
  
      // Client-side bracket generation
      const shuffledTeams = [...teams].sort(() => Math.random() - 0.5);
      
      let currentRound = shuffledTeams
        .map((team, index) => ({
          round: 1,
          team1: team,
          team2: shuffledTeams[index + 1] || "BYE",
        }))
        .filter((_, index) => index % 2 === 0);
  
      const fullBracket = [currentRound];
      let roundNumber = 1;
  
      while (currentRound.length > 1) {
        const nextRound = [];
        for (let i = 0; i < currentRound.length; i += 2) {
          if (currentRound[i + 1]) {
            nextRound.push({
              round: roundNumber + 1,
              team1: `Winner of ${currentRound[i].team1} vs ${currentRound[i].team2}`,
              team2: `Winner of ${currentRound[i + 1].team1} vs ${currentRound[i + 1].team2}`,
            });
          }
        }
        roundNumber++;
        currentRound = nextRound;
        if (nextRound.length > 0) {
          fullBracket.push(nextRound);
        }
      }
  
      // Format for API - matches the server's expected format
      const bracketForServer = fullBracket.map(round => 
        round.map(match => [match.team1, match.team2 === "BYE" ? null : match.team2])
      );
  
      // Save to backend - matches the server's expected structure
      await axios.post(
        `${API_BASE_URL}/events/${encodeURIComponent(event_name)}/save-fixture`,
        {
          event_name,
          bracket: bracketForServer
        }
      );
  
      // Update UI with the new bracket
      setBracket(fullBracket);
    } catch (err) {
      console.error("❌ Error generating fixture:", err);
      setError(err.response?.data?.error || "❌ Failed to generate fixture. Please check the data format.");
    } finally {
      setLoading(prev => ({ ...prev, generating: false }));
    }
  };

  const isLoading = loading.teams || loading.fixture;

  return (
    <div className="teams-list-container">
      <h2>Teams Registered for {decodeURIComponent(event_name)}</h2>
      
      {isLoading && <p>⏳ Loading data...</p>}
      {error && <p className="error">{error}</p>}

      {!isLoading && !error && (
        <>
          {teams.length > 0 ? (
            <>
              <table className="teams-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Team Name</th>
                  </tr>
                </thead>
                <tbody>
                  {teams.map((team, index) => (
                    <tr key={`${team}-${index}`}>
                      <td>{index + 1}</td>
                      <td>{team}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {bracket ? (
                <div className="fixture-bracket">
                  <h3>Tournament Bracket</h3>
                  <div className="bracket-container">
                    {bracket.map((round, roundIndex) => (
                      <div key={`round-${roundIndex}`} className="round">
                        <h4>Round {roundIndex + 1}</h4>
                        {round.map((match, matchIndex) => (
                          <div key={`match-${roundIndex}-${matchIndex}`} className="match">
                            <div className="team-box">{match.team1}</div>
                            <span className="vs">vs</span>
                            <div className="team-box">
                              {match.team2 || <span className="bye">BYE</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <button 
                  className="generate-fixture-button"
                  onClick={generateFixture}
                  disabled={loading.generating}
                >
                  {loading.generating ? 'Generating...' : '⚡ Generate Fixture'}
                </button>
              )}
            </>
          ) : (
            <p>No teams registered yet.</p>
          )}
        </>
      )}

      <button className="back-button" onClick={() => navigate("/")}>
        🔙 Back to Events
      </button>
    </div>
  );
}