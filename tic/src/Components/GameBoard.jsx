import React, { useState, useEffect } from 'react';
import WinnerPopup from './WinnerPopup';
import Board from './Board';
import PlayerInfo from './PlayerInfo';

const adjustColor = (color, amount) => {
  return '#' + color.replace(/^#/, '').replace(/../g, color => ('0'+Math.min(255, Math.max(0, parseInt(color, 16) + amount)).toString(16)).substr(-2));
};

export default function GameBoard({ darkMode, gameConfig, onGoBack }) {
  const { mode, xPlayer, oPlayer } = gameConfig;
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [history, setHistory] = useState([]);
  const [showWinnerPopup, setShowWinnerPopup] = useState(false);

  const calculateWinner = (squares) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  const winner = calculateWinner(board);
  const isBoardFull = board.every(square => square !== null);
  const currentPlayer = isXNext ? 'X' : 'O';

  useEffect(() => {
    if (winner || isBoardFull) {
      setShowWinnerPopup(true);
    }
  }, [winner, isBoardFull]);

  const makeComputerMove = (currentBoard) => {
    const availablePositions = currentBoard
      .map((val, idx) => val === null ? idx : null)
      .filter(val => val !== null);

    if (availablePositions.length === 0) return;

    const aiMove = findBestMove(currentBoard, availablePositions);
    
    setTimeout(() => {
      const newBoard = [...currentBoard];
      newBoard[aiMove] = 'O';
      setBoard(newBoard);
      setHistory(prev => [...prev, { board: newBoard, player: 'O', move: aiMove }]);
      setIsXNext(true);
    }, 500);
  };

  const findBestMove = (squares, available) => {
    for (let pos of available) {
      const testBoard = [...squares];
      testBoard[pos] = 'O';
      if (calculateWinner(testBoard) === 'O') return pos;
    }

    for (let pos of available) {
      const testBoard = [...squares];
      testBoard[pos] = 'X';
      if (calculateWinner(testBoard) === 'X') return pos;
    }

    if (available.includes(4)) return 4;

    const corners = [0, 2, 6, 8].filter(pos => available.includes(pos));
    if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];

    return available[Math.floor(Math.random() * available.length)];
  };

  useEffect(() => {
    if (mode === 'computer' && !isXNext && !winner && !isBoardFull) {
      makeComputerMove(board);
    }
  });

  const handleClick = (index) => {
    if (board[index] || winner || isBoardFull) return;
    if (mode === 'computer' && !isXNext) return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);
    setHistory([...history, { board: newBoard, player: currentPlayer, move: index }]);
    setIsXNext(!isXNext);
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setHistory([]);
    setShowWinnerPopup(false);
  };

  const undoMove = () => {
    if (history.length === 0) return;
    
    const movesToUndo = mode === 'computer' ? 2 : 1;
    const newHistory = history.slice(0, -movesToUndo);
    
    if (newHistory.length === 0) {
      resetGame();
    } else {
      setBoard(newHistory[newHistory.length - 1].board);
      setIsXNext(newHistory.length % 2 === 0);
      setHistory(newHistory);
    }
    setShowWinnerPopup(false);
  };

  const getStatus = () => {
    if (winner) {
      return `🎉 ${winner === 'X' ? xPlayer.name : oPlayer.name} Wins! 🎉`;
    }
    if (isBoardFull) {
      return "🤝 It's a Draw! 🤝";
    }
    return `${isXNext ? '❌' : '⭕'} ${isXNext ? xPlayer.name : oPlayer.name}'s Turn`;
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode 
        ? 'bg-gradient-to-br from-black via-gray-900 to-black' 
        : 'bg-gradient-to-br from-blue-50 via-white to-blue-100'
    }`}>
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes shimmer {
          0%, 100% { text-shadow: 0 0 10px rgba(59, 130, 246, 0.5); }
          50% { text-shadow: 0 0 30px rgba(59, 130, 246, 0.9), 0 0 50px rgba(29, 78, 216, 0.7); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes floatEmoji {
          0% { opacity: 0; transform: translateY(0) scale(0.8); }
          50% { opacity: 1; transform: translateY(-40px) scale(1); }
          100% { opacity: 0; transform: translateY(-80px) scale(0.8); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.5); }
          50% { box-shadow: 0 0 40px rgba(59, 130, 246, 0.8), 0 0 60px rgba(29, 78, 216, 0.6); }
        }
        @keyframes bounce-in {
          0% { opacity: 0; transform: scale(0.3) rotate(-180deg); }
          50% { opacity: 1; }
          100% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.6s ease-out;
        }
        .animate-shimmer {
          animation: shimmer 3s ease-in-out infinite;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        .animate-bounce-in {
          animation: bounce-in 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }
        .animate-slideInLeft {
          animation: slideInLeft 0.7s ease-out;
        }
        .animate-slideInRight {
          animation: slideInRight 0.7s ease-out;
        }
        .floating-emoji {
          position: fixed;
          pointer-events: none;
          font-size: 3rem;
          animation: floatEmoji 3s ease-out forwards;
        }
      `}</style>

      <WinnerPopup
        show={showWinnerPopup}
        winner={winner}
        xPlayer={xPlayer}
        oPlayer={oPlayer}
        darkMode={darkMode}
        onReset={resetGame}
        onGoBack={onGoBack}
      />

      <div className={`flex justify-between items-center p-4 sm:p-6 relative overflow-hidden backdrop-blur-sm ${
        darkMode ? 'bg-slate-800/80' : 'bg-white/80'
      }`}>
        <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-blue-300/20 to-cyan-400/20 animate-pulse"></div>
        <button
          onClick={onGoBack}
          className={`px-4 py-2 rounded-lg font-semibold transition-all z-10 text-sm sm:text-base animate-slideInLeft
            ${darkMode
              ? 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white'
              : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
            } transform hover:scale-105 shadow-lg`}
        >
          ⬅️ Back
        </button>
        <h1 className="text-3xl sm:text-4xl font-black z-10 text-center animate-slideDown animate-shimmer animate-float" 
            style={{ 
              color: darkMode ? '#60a5fa' : '#1e40af',
              letterSpacing: '0.05em'
            }}>
          🎮 Tic Tac Toe 🎮
        </h1>
        <div className="text-2xl sm:text-3xl animate-bounce z-10">🚀</div>
      </div>

      <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-6 sm:py-8">
        <div className={`rounded-2xl shadow-2xl p-4 sm:p-8 max-w-2xl w-full transition-colors duration-300 relative overflow-hidden ${
          darkMode ? 'bg-slate-800/95' : 'bg-white/95'
        } backdrop-blur-md animate-bounce-in animate-pulse-glow`}>
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-400/30 to-cyan-400/30 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-blue-500/30 to-blue-400/30 rounded-full blur-3xl animate-float" style={{animationDelay: '1s'}}></div>

          <PlayerInfo
            xPlayer={xPlayer}
            oPlayer={oPlayer}
            isXNext={isXNext}
            darkMode={darkMode}
          />

          <div className={`text-lg sm:text-2xl font-bold text-center mb-6 sm:mb-8 px-3 sm:px-4 py-3 sm:py-4 rounded-xl transition-all relative overflow-hidden animate-slideInRight ${
            winner 
              ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' 
              : isBoardFull 
              ? 'bg-gradient-to-r from-gray-600 to-gray-700 text-white'
              : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white'
          } shadow-lg`}>
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.4),transparent)]"></div>
            {getStatus()}
            <span className="inline-block animate-bounce ml-2">✨</span>
          </div>

          <Board
            board={board}
            xPlayer={xPlayer}
            oPlayer={oPlayer}
            darkMode={darkMode}
            winner={winner}
            isBoardFull={isBoardFull}
            onCellClick={handleClick}
          />

          <div className="space-y-3 relative z-10">
            <button
              onClick={resetGame}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold py-3 rounded-lg transition-all transform hover:scale-105 shadow-lg text-sm sm:text-base hover:shadow-xl active:scale-95 animate-slideInLeft"
              style={{animationDelay: '0.1s'}}
            >
              🔄 New Game
            </button>
            <button
              onClick={undoMove}
              disabled={history.length === 0}
              className={`w-full font-bold py-3 rounded-lg transition-all text-sm sm:text-base ${
                history.length === 0
                  ? darkMode ? 'bg-slate-600/50 text-slate-500 cursor-not-allowed' : 'bg-slate-300/50 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white transform hover:scale-105 shadow-lg hover:shadow-xl active:scale-95'
              } animate-slideInRight`}
              style={{animationDelay: '0.2s'}}
            >
              ↩️ Undo Move
            </button>
          </div>

          {history.length > 0 && (
            <div className={`mt-6 pt-6 border-t ${darkMode ? 'border-slate-700' : 'border-slate-300'} animate-slideInLeft`}>
              <p className={`text-sm font-semibold mb-3 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                📋 Move History ({history.length}) 📊
              </p>
              <div className="flex flex-wrap gap-2">
                {history.map((move, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-full text-xs font-medium text-white shadow-md transform hover:scale-110 transition-transform hover:shadow-lg animate-bounce-in"
                    style={{
                      background: `linear-gradient(135deg, ${move.player === 'X' ? xPlayer.color : oPlayer.color}, ${
                        move.player === 'X' ? adjustColor(xPlayer.color, -20) : adjustColor(oPlayer.color, -20)
                      })`,
                      animationDelay: `${idx * 0.05}s`
                    }}
                  >
                    {move.player === 'X' ? '❌' : '⭕'}: {move.move + 1}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}