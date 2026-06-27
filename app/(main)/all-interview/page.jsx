// "use client"
// import React, { useEffect, useState, useRef, useCallback } from 'react'
// import { Camera, RotateCcw, AlertCircle } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { Plus } from 'lucide-react';
// import { supabase } from '@/services/supabaseClient';
// import { useUser } from '@/app/provider';
// import { usePageVisibility } from '@/hooks/usePageVisibility';
// import InterviewCard from '../dashboard/_components/InterviewCard';
// import { Skeleton } from '@/components/ui/skeleton';
// import { toast } from 'sonner';

// function AllInterviews() {
//   const [interviewList, setInterviewList] = useState([]);
//   const [loading, setLoading] = useState(true); // Start with true to show skeleton
//   const [error, setError] = useState(null);
//   const [retryCount, setRetryCount] = useState(0);
//   const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);
//   const { user } = useUser();
//   const abortControllerRef = useRef(null);
//   const fetchTimeoutRef = useRef(null);

//   // Memoized fetch function
//   const GetInterviewList = useCallback(async (isRetry = false) => {
//     // Prevent race conditions - abort previous request
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//     }

//     // Clear previous timeout
//     if (fetchTimeoutRef.current) {
//       clearTimeout(fetchTimeoutRef.current);
//     }

//     abortControllerRef.current = new AbortController();
    
//     if (!user?.email) {
//       console.log("No user email available");
//       setError(null);
//       setInterviewList([]);
//       setLoading(false);
//       setHasAttemptedFetch(true);
//       return;
//     }

//     try {
//       setLoading(true);
//       setError(null);

//       // Fetch data from Supabase (no strict timeout - let it complete naturally)
//       const { data: Interviews, error } = await supabase
//         .from('Interviews')
//         .select('*')
//         .eq('userEmail', user.email)
//         .order('created_at', { ascending: false });

//       if (abortControllerRef.current?.signal.aborted) {
//         return;
//       }

//       if (error) {
//         throw new Error(error.message || 'Failed to fetch interviews');
//       }

//       setInterviewList(Interviews || []);
//       setError(null);
//       setRetryCount(0);
//       setHasAttemptedFetch(true);
      
//       if (!isRetry) {
//         toast.success('Interviews loaded successfully');
//       }
//     } catch (err) {
//       if (err.name === 'AbortError') {
//         console.log('Fetch aborted');
//         return;
//       }

//       console.error('Error fetching interviews:', err);
//       setError(err.message);
//       setInterviewList([]);
//       setHasAttemptedFetch(true);
      
//       // Auto-retry with exponential backoff (max 3 retries)
//       if (retryCount < 3) {
//         const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 5000);
//         toast.error(`Failed to load interviews. Retrying in ${backoffDelay / 1000}s...`);
        
//         fetchTimeoutRef.current = setTimeout(() => {
//           setRetryCount(prev => prev + 1);
//         }, backoffDelay);
//       } else {
//         toast.error('Failed to load interviews after multiple attempts. Please try again.');
//       }
//     } finally {
//       setLoading(false);
//       if (fetchTimeoutRef.current) {
//         clearTimeout(fetchTimeoutRef.current);
//       }
//     }
//   }, [user?.email, retryCount]);

//   // Trigger fetch when user changes or retry count changes
//   useEffect(() => {
//     GetInterviewList();
    
//     return () => {
//       if (abortControllerRef.current) {
//         abortControllerRef.current.abort();
//       }
//       if (fetchTimeoutRef.current) {
//         clearTimeout(fetchTimeoutRef.current);
//       }
//     };
//   }, [user?.email, GetInterviewList, retryCount]);

//   const handleRetry = () => {
//     setRetryCount(0);
//     GetInterviewList(true);
//   };

//   // Refetch data when page becomes visible or window gets focus
//   usePageVisibility(() => {
//     if (user?.email) {
//       GetInterviewList();
//     }
//   }, [user?.email, GetInterviewList]);

//   const LoadingSkeleton = () => (
//     <div className='grid grid-cols-2 xl:grid-cols-3 gap-5 mt-4'>
//       {[1, 2, 3, 4, 5, 6].map((item) => (
//         <div key={item} className='p-4 rounded-lg border'>
//           <Skeleton className='h-40 w-full rounded-lg mb-3' />
//           <Skeleton className='h-4 w-3/4 mb-2' />
//           <Skeleton className='h-4 w-1/2' />
//         </div>
//       ))}
//     </div>
//   );

//   return (
//     <div className='my-5'>
//       <h2 className='font-bold text-xl mb-4'>All Created Interviews</h2>

//       <div>
//         {/* Loading State */}
//         {loading && <LoadingSkeleton />}

//         {/* Error State */}
//         {error && !loading && (
//           <div className='p-4 flex flex-col items-start gap-3 rounded-lg mt-5 bg-red-50 border border-red-200'>
//             <div className='flex items-center gap-2'>
//               <AlertCircle className='text-red-600 h-5 w-5' />
//               <span className='font-semibold text-red-800'>Error: {error}</span>
//             </div>
//             <Button 
//               onClick={handleRetry} 
//               className='bg-red-600 hover:bg-red-700 text-white flex items-center gap-2'
//             >
//               <RotateCcw size={16} /> Retry
//             </Button>
//           </div>
//         )}

//         {/* Empty State */}
//         {!loading && !error && hasAttemptedFetch && interviewList?.length === 0 && (
//           <div className='p-8 flex flex-col items-center gap-3 rounded-xl mt-5 bg-gray-50'>
//             <Camera className='text-primary bg-blue-100 rounded-lg h-8 w-8 p-2' />
//             <h2>You don't have any interview created!</h2>
//             <Button className='bg-primary'><Plus /> Create New Interview</Button>
//           </div>
//         )}

//         {/* Success State */}
//         {!loading && !error && interviewList && interviewList.length > 0 && (
//           <div className='grid grid-cols-2 xl:grid-cols-3 gap-5 mt-4'>
//             {interviewList.map((item, index) => (
//               <InterviewCard interview={item} key={item.id || index} />
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }

// export default AllInterviews
"use client"
import React, { useEffect, useState } from 'react'
import { Camera, Plus, AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser } from '@/app/provider';
import InterviewCard from '../dashboard/_components/InterviewCard';
import { Skeleton } from '@/components/ui/skeleton';

function AllInterviews() {
  const [interviewList, setInterviewList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useUser();

  const fetchInterviews = async () => {
    if (!user?.email) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/get-interviews?email=${user.email}`);
      const { data, error } = await res.json();
      if (error) throw new Error(error);
      setInterviewList(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, [user?.email]);

  if (loading) return <LoadingSkeleton count={6} />;

  if (error) return (
    <div className='p-4 flex flex-col items-start gap-3 rounded-lg mt-5 bg-red-50 border border-red-200'>
      <div className='flex items-center gap-2'>
        <AlertCircle className='text-red-600 h-5 w-5' />
        <span className='font-semibold text-red-800'>{error}</span>
      </div>
      <Button onClick={fetchInterviews} className='bg-red-600 hover:bg-red-700 text-white flex items-center gap-2'>
        <RotateCcw size={16} /> Retry
      </Button>
    </div>
  );

  if (interviewList.length === 0) return (
    <div className='p-8 flex flex-col items-center gap-3 rounded-xl mt-5 bg-gray-50'>
      <Camera className='text-primary bg-blue-100 rounded-lg h-8 w-8 p-2' />
      <h2>You don't have any interview created!</h2>
      <Button className='bg-primary'><Plus /> Create New Interview</Button>
    </div>
  );

  return (
    <div className='my-5'>
      <h2 className='font-bold text-xl mb-4'>All Created Interviews</h2>
      <div className='grid grid-cols-2 xl:grid-cols-3 gap-5 mt-4'>
        {interviewList.map((item, index) => (
          <InterviewCard interview={item} key={item.id || index} />
        ))}
      </div>
    </div>
  );
}

const LoadingSkeleton = ({ count = 3 }) => (
  <div className='grid grid-cols-2 xl:grid-cols-3 gap-5 mt-4'>
    {Array(count).fill(0).map((_, i) => (
      <div key={i} className='p-4 rounded-lg border'>
        <Skeleton className='h-40 w-full rounded-lg mb-3' />
        <Skeleton className='h-4 w-3/4 mb-2' />
        <Skeleton className='h-4 w-1/2' />
      </div>
    ))}
  </div>
);

export default AllInterviews;