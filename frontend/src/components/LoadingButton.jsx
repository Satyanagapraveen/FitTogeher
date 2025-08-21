import React, { useState } from 'react';
import { Button } from './ui/button';
import RunningLoader from './RunningLoader';

const LoadingButton = ({ 
  children, 
  loading = false, 
  loadingText = "Loading...",
  ...props 
}) => {
  return (
    <Button {...props} disabled={loading || props.disabled}>
      {loading ? (
        <div className="flex items-center">
          <RunningLoader className="mr-2" />
          <span>{loadingText}</span>
        </div>
      ) : (
        children
      )}
    </Button>
  );
};

const YourComponent = () => {
  const [progressLoading, setProgressLoading] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [progressForm, setProgressForm] = useState({});
  const [currentView, setCurrentView] = useState('');

  const handleJoinChallenge = async (challengeId) => {
    setJoinLoading(challengeId); // Set which challenge is loading
    
    try {
      // Your existing code
      
    } catch (error) {
      alert('Failed to join challenge: ' + error.message);
    } finally {
      setJoinLoading(false);
    }
  };

  return (
    <>
      <LoadingButton 
        variant="success" 
        className="w-full"
        loading={progressLoading}
        loadingText="Starting..."
        onClick={() => {
          setProgressLoading(true);
          setProgressForm(prev => ({
            ...prev,
            challenge_id: challenge.challenge_id
          }));
          setCurrentView('progress');
          setTimeout(() => setProgressLoading(false), 500);
        }}
      >
        Start
      </LoadingButton>
      <LoadingButton 
        variant="outline" 
        className="w-full"
        loading={joinLoading === challenge.challenge_id}
        loadingText="Joining..."
        onClick={() => handleJoinChallenge(challenge.challenge_id)}
      >
        Join Challenge
      </LoadingButton>
    </>
  );
};

export default LoadingButton;

// Example replacement in App.js
// Import the new component at the top
import LoadingButton from './components/LoadingButton';

// Then replace Button with LoadingButton throughout the code:

// For example, change this:
<>
  <Button 
    type="submit" 
    disabled={loading} 
    className="w-full bg-gradient-to-r from-emerald-500 to-blue-500"
  >
    {loading ? (
      <React.Fragment>
        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Signing in...
      </React.Fragment>
    ) : 'Sign In'}
  </Button>

  // To this:
  <LoadingButton 
    type="submit" 
    loading={loading} 
    loadingText="Creating account..." 
    className="w-full bg-gradient-to-r from-emerald-500 to-blue-500"
  >
    Create Account
  </LoadingButton>
</>