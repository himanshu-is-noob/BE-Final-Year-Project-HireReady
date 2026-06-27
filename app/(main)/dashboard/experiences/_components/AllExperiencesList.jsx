// 'use client'
// import React, { useState, useEffect, useRef, useCallback } from 'react'
// import { supabase } from '@/services/supabaseClient'
// import { useUser } from '@/app/provider';
// import { usePageVisibility } from '@/hooks/usePageVisibility';
// import ExperienceCard from './ExperienceCard';
// import { Skeleton } from '@/components/ui/skeleton';
// import { AlertCircle, RotateCcw } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { toast } from 'sonner';

// function AllExperiencesList() {
//   const [experiencesList, setExperienceList] = useState([]);
//   const [loading, setLoading] = useState(true); // Start with true
//   const [error, setError] = useState(null);
//   const [retryCount, setRetryCount] = useState(0);
//   const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);
//   const { user } = useUser();
//   const abortControllerRef = useRef(null);
//   const fetchTimeoutRef = useRef(null);

//   const fetchExperiences = useCallback(async (isRetry = false) => {
//     // Prevent race conditions
//     if (abortControllerRef.current) {
//       abortControllerRef.current.abort();
//     }

//     if (fetchTimeoutRef.current) {
//       clearTimeout(fetchTimeoutRef.current);
//     }

//     abortControllerRef.current = new AbortController();

//     if (!user?.email) {
//       console.log("No user email available");
//       setError(null);
//       setExperienceList([]);
//       setLoading(false);
//       setHasAttemptedFetch(true);
//       return;
//     }

//     try {
//       setLoading(true);
//       setError(null);

//       const { data: Experiences, error } = await supabase
//         .from('Experiences')
//         .select('*')
//         .eq('email', user?.email)
//         .order('created_at', { ascending: false });

//       if (abortControllerRef.current?.signal.aborted) {
//         return;
//       }

//       if (error) {
//         throw new Error(error.message || 'Failed to fetch experiences');
//       }

//       setExperienceList(Experiences || []);
//       setError(null);
//       setRetryCount(0);
//       setHasAttemptedFetch(true);

//       if (!isRetry) {
//         console.log("Experiences loaded");
//         //toast.success('Experiences loaded');
//       }
//     } catch (err) {
//       if (err.name === 'AbortError') return;

//       console.error('Error fetching experiences:', err);
//       setError(err.message);
//       setExperienceList([]);
//       setHasAttemptedFetch(true);

//       // Auto-retry with exponential backoff
//       if (retryCount < 3) {
//         const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 5000);
//         toast.error(`Failed to load. Retrying in ${backoffDelay / 1000}s...`);
        
//         fetchTimeoutRef.current = setTimeout(() => {
//           setRetryCount(prev => prev + 1);
//         }, backoffDelay);
//       } else {
//         toast.error('Failed to load experiences');
//       }
//     } finally {
//       setLoading(false);
//       if (fetchTimeoutRef.current) {
//         clearTimeout(fetchTimeoutRef.current);
//       }
//     }
//   }, [user?.email, retryCount]);

//   useEffect(() => {
//     fetchExperiences();

//     return () => {
//       if (abortControllerRef.current) {
//         abortControllerRef.current.abort();
//       }
//       if (fetchTimeoutRef.current) {
//         clearTimeout(fetchTimeoutRef.current);
//       }
//     };
//   }, [user?.email, fetchExperiences, retryCount]);

//   const handleRetry = () => {
//     setRetryCount(0);
//     fetchExperiences(true);
//   };

//   // Refetch data when page becomes visible
//   usePageVisibility(() => {
//     if (user?.email) {
//       fetchExperiences();
//     }
//   }, [user?.email, fetchExperiences]);

//   const LoadingSkeleton = () => (
//     <div className='grid grid-cols-2 xl:grid-cols-3 gap-5 mt-4'>
//       {[1, 2, 3].map((item) => (
//         <div key={item} className='p-4 rounded-lg border'>
//           <Skeleton className='h-40 w-full rounded-lg mb-3' />
//           <Skeleton className='h-4 w-3/4 mb-2' />
//           <Skeleton className='h-4 w-1/2' />
//         </div>
//       ))}
//     </div>
//   );

//   return (
//     <div>
//       <h3 className='font-semibold text-lg mb-4'>My Experiences</h3>

//       {loading && <LoadingSkeleton />}

//       {error && !loading && (
//         <div className='p-4 flex flex-col items-start gap-3 rounded-lg mt-5 bg-red-50 border border-red-200'>
//           <div className='flex items-center gap-2'>
//             <AlertCircle className='text-red-600 h-5 w-5' />
//             <span className='font-semibold text-red-800'>Error: {error}</span>
//           </div>
//           <Button 
//             onClick={handleRetry} 
//             className='bg-red-600 hover:bg-red-700 text-white flex items-center gap-2'
//           >
//             <RotateCcw size={16} /> Retry
//           </Button>
//         </div>
//       )}

//       {!loading && !error && hasAttemptedFetch && experiencesList.length === 0 && (
//         <div className='p-8 flex flex-col items-center gap-3 rounded-xl mt-5 bg-gray-50'>
//           <p className='text-gray-600'>No experiences added yet. Add your first experience!</p>
//         </div>
//       )}

//       {!loading && !error && experiencesList.length > 0 && (
//         <div className='grid grid-cols-2 xl:grid-cols-3 gap-5 mt-4'>
//           {experiencesList.map((item, index) => (
//             <ExperienceCard experience={item} key={item.id || index} />
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// export default AllExperiencesList;

'use client'
import React, { useEffect, useState } from 'react'
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser } from '@/app/provider';
import ExperienceCard from './ExperienceCard';
import { Skeleton } from '@/components/ui/skeleton';

function AllExperiencesList() {
  const [experiencesList, setExperiencesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useUser();

  const fetchExperiences = async () => {
    if (!user?.email) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/get-experiences?email=${user.email}`);
      const { data, error } = await res.json();
      if (error) throw new Error(error);
      setExperiencesList(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, [user?.email]);

  if (loading) return <LoadingSkeleton />;

  if (error) return (
    <div className='p-4 flex flex-col items-start gap-3 rounded-lg mt-5 bg-red-50 border border-red-200'>
      <div className='flex items-center gap-2'>
        <AlertCircle className='text-red-600 h-5 w-5' />
        <span className='font-semibold text-red-800'>{error}</span>
      </div>
      <Button onClick={fetchExperiences} className='bg-red-600 hover:bg-red-700 text-white flex items-center gap-2'>
        <RotateCcw size={16} /> Retry
      </Button>
    </div>
  );

  if (experiencesList.length === 0) return (
    <div className='p-8 flex flex-col items-center gap-3 rounded-xl mt-5 bg-gray-50'>
      <p className='text-gray-600'>No experiences added yet. Add your first experience!</p>
    </div>
  );

  return (
    <div>
      <h3 className='font-semibold text-lg mb-4'>My Experiences</h3>
      <div className='grid grid-cols-2 xl:grid-cols-3 gap-5 mt-4'>
        {experiencesList.map((item, index) => (
          <ExperienceCard experience={item} key={item.id || index} />
        ))}
      </div>
    </div>
  );
}

const LoadingSkeleton = () => (
  <div className='grid grid-cols-2 xl:grid-cols-3 gap-5 mt-4'>
    {[1, 2, 3].map((i) => (
      <div key={i} className='p-4 rounded-lg border'>
        <Skeleton className='h-40 w-full rounded-lg mb-3' />
        <Skeleton className='h-4 w-3/4 mb-2' />
        <Skeleton className='h-4 w-1/2' />
      </div>
    ))}
  </div>
);

export default AllExperiencesList;