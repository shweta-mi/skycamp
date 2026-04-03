import React, { useState, useEffect } from "react";
import { BrowserProvider, Contract } from "ethers";
import { Toaster, toast } from "react-hot-toast";
import { Wallet, CheckCircle2, Trophy, Loader2, PlusCircle, Play, Square } from "lucide-react";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "./constants";

export default function App() {
  const [account, setAccount] = useState(null);
  const[contract, setContract] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const[candidates, setCandidates] = useState([]);
  const [winner, setWinner] = useState(null);
  const[votingState, setVotingState] = useState(0); // 0: NotStarted, 1: InProgress, 2: Ended
  const [isLoading, setIsLoading] = useState(false);
  const[newCandidateName, setNewCandidateName] = useState("");

  // Connect MetaMask Wallet
  const connectWallet = async () => {
    if (!window.ethereum) return toast.error("Please install MetaMask!");
    
    try {
      const provider = new BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts",[]);
      const signer = await provider.getSigner();
      const votingContract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      
      setAccount(accounts[0]);
      setContract(votingContract);
      toast.success("Wallet Connected!");
      
      fetchContractData(votingContract, accounts[0]);
    } catch (error) {
      toast.error("Failed to connect wallet.");
      console.error(error);
    }
  };

  // Fetch initial contract states
  const fetchContractData = async (votingContract, userAddress) => {
    try {
      const owner = await votingContract.owner();
      setIsOwner(owner.toLowerCase() === userAddress.toLowerCase());

      const state = await votingContract.state();
      setVotingState(Number(state));

      const voted = await votingContract.voters(userAddress);
      setHasVoted(voted);

      const candidatesList = await votingContract.getAllCandidates();
      setCandidates(candidatesList);

      if (Number(state) === 2) {
        const winningCandidate = await votingContract.getWinner();
        setWinner(winningCandidate);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  // Smart Contract Interaction: Add Candidate
  const addCandidate = async (e) => {
    e.preventDefault();
    if (!newCandidateName) return toast.error("Enter candidate name!");
    
    try {
      setIsLoading(true);
      const tx = await contract.addCandidate(newCandidateName);
      await tx.wait();
      toast.success("Candidate added successfully!");
      setNewCandidateName("");
      fetchContractData(contract, account);
    } catch (error) {
      toast.error(error.reason || "Failed to add candidate");
    } finally {
      setIsLoading(false);
    }
  };

  // Smart Contract Interaction: Vote
  const vote = async (id) => {
    try {
      setIsLoading(true);
      const tx = await contract.vote(id);
      await tx.wait();
      toast.success("Vote cast successfully!");
      fetchContractData(contract, account);
    } catch (error) {
      toast.error(error.reason || "Failed to cast vote");
    } finally {
      setIsLoading(false);
    }
  };

  // Smart Contract Interaction: Change State
  const changeVotingState = async (action) => {
    try {
      setIsLoading(true);
      const tx = action === 'start' ? await contract.startVoting() : await contract.endVoting();
      await tx.wait();
      toast.success(`Voting ${action === 'start' ? 'started' : 'ended'}!`);
      fetchContractData(contract, account);
    } catch (error) {
      toast.error(error.reason || "Failed to change voting state");
    } finally {
      setIsLoading(false);
    }
  };

  // Listen to account changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", () => window.location.reload());
      window.ethereum.on("chainChanged", () => window.location.reload());
    }
  },[]);

  return (
    <div className="min-h-screen font-sans selection:bg-indigo-500 selection:text-white">
      <Toaster position="bottom-right" />
      
      {/* Navbar */}
      <nav className="flex justify-between items-center p-6 bg-slate-800/50 border-b border-slate-700 backdrop-blur-md sticky top-0 z-50">
        <div className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          VoteChain
        </div>
        <button
          onClick={connectWallet}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 transition-all rounded-full font-medium shadow-lg shadow-indigo-500/30"
        >
          <Wallet size={18} />
          {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Connect Wallet"}
        </button>
      </nav>

      <main className="max-w-6xl mx-auto p-8">
        {!account ? (
          <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6 animate-fade-in">
            <div className="p-6 bg-slate-800 rounded-full border border-slate-700">
              <Wallet size={64} className="text-indigo-400" />
            </div>
            <h1 className="text-4xl font-bold">Welcome to Web3 Voting</h1>
            <p className="text-slate-400 max-w-md">Connect your MetaMask wallet to participate in secure, decentralized elections.</p>
          </div>
        ) : (
          <div className="space-y-12">
            
            {/* Status Banner */}
            <div className="flex justify-between items-center p-6 bg-slate-800 rounded-2xl border border-slate-700 shadow-xl">
              <div>
                <h2 className="text-xl font-semibold text-slate-200">Current Status</h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className="relative flex h-3 w-3">
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${votingState === 1 ? 'bg-green-400' : 'bg-amber-400'}`}></span>
                    <span className={`relative inline-flex rounded-full h-3 w-3 ${votingState === 1 ? 'bg-green-500' : 'bg-amber-500'}`}></span>
                  </span>
                  <span className="text-slate-400">
                    {votingState === 0 && "Voting has not started yet."}
                    {votingState === 1 && "Voting is live."}
                    {votingState === 2 && "Voting has ended."}
                  </span>
                </div>
              </div>
              {hasVoted && (
                <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-400 rounded-lg border border-green-500/20">
                  <CheckCircle2 size={20} />
                  <span className="font-medium">Vote Casted</span>
                </div>
              )}
            </div>

            {/* Admin Panel (Only visible to owner) */}
            {isOwner && (
              <div className="p-6 bg-indigo-950/30 border border-indigo-500/30 rounded-2xl space-y-6">
                <h2 className="text-xl font-semibold text-indigo-300">Admin Controls</h2>
                
                {votingState === 0 && (
                  <form onSubmit={addCandidate} className="flex gap-4">
                    <input
                      type="text"
                      placeholder="Candidate Name"
                      value={newCandidateName}
                      onChange={(e) => setNewCandidateName(e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none text-slate-100"
                    />
                    <button type="submit" disabled={isLoading} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg transition-all disabled:opacity-50">
                      {isLoading ? <Loader2 className="animate-spin" size={20} /> : <PlusCircle size={20} />}
                      Add Candidate
                    </button>
                  </form>
                )}

                <div className="flex gap-4">
                  {votingState === 0 && (
                    <button onClick={() => changeVotingState('start')} disabled={isLoading || candidates.length === 0} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-6 py-2 rounded-lg transition-all disabled:opacity-50">
                      <Play size={18} /> Start Voting
                    </button>
                  )}
                  {votingState === 1 && (
                    <button onClick={() => changeVotingState('end')} disabled={isLoading} className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg transition-all disabled:opacity-50">
                      <Square size={18} /> End Voting
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Winner Section */}
            {votingState === 2 && winner && (
              <div className="flex flex-col items-center justify-center p-12 bg-gradient-to-b from-amber-500/20 to-slate-800 rounded-3xl border border-amber-500/30 shadow-2xl">
                <Trophy size={64} className="text-amber-400 mb-6 drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]" />
                <h2 className="text-3xl font-bold text-slate-100">Winner Declared!</h2>
                <div className="mt-4 text-5xl font-extrabold bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">
                  {winner.name}
                </div>
                <p className="mt-4 text-amber-200/80 font-medium">Won with {Number(winner.voteCount)} votes</p>
              </div>
            )}

            {/* Candidates Grid */}
            <div className="space-y-6">
              <h2 className="text-2xl font-semibold border-b border-slate-700 pb-2">Candidates</h2>
              {candidates.length === 0 ? (
                <p className="text-slate-500">No candidates available yet.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {candidates.map((candidate, index) => (
                    <div 
                      key={index}
                      className="group bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-lg hover:border-indigo-500/50 hover:shadow-indigo-500/10 transition-all duration-300 transform hover:-translate-y-1"
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div>
                          <p className="text-sm text-slate-400 font-medium mb-1">Candidate #{Number(candidate.id) + 1}</p>
                          <h3 className="text-2xl font-bold text-slate-100 group-hover:text-indigo-400 transition-colors">{candidate.name}</h3>
                        </div>
                        <div className="bg-slate-900 px-4 py-2 rounded-lg border border-slate-700 flex flex-col items-center">
                          <span className="text-2xl font-bold text-slate-200">{Number(candidate.voteCount)}</span>
                          <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Votes</span>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => vote(candidate.id)}
                        disabled={votingState !== 1 || hasVoted || isLoading}
                        className="w-full py-3 rounded-xl font-semibold transition-all flex justify-center items-center gap-2
                          disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed
                          bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25"
                      >
                        {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Vote for Candidate"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
}