"use client"
import { useUser } from '@/app/provider';
import { usePageVisibility } from '@/hooks/usePageVisibility';
import { Button } from '@/components/ui/button';
import { supabase } from '@/services/supabaseClient'
import { Camera, RotateCcw, AlertCircle } from 'lucide-react';
import React, { useEffect, useState, useRef, useCallback } from 'react'
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import InterviewCard from '../dashboard/_components/InterviewCard';

function ScheduledInterview() {
    const { user } = useUser();
    const [interviewList, setInterviewList] = useState([]);
    const [loading, setLoading] = useState(true); // Start with true to show skeleton
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);
    const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);
    const abortControllerRef = useRef(null);
    const fetchTimeoutRef = useRef(null);

    const GetInterviewList = useCallback(async (isRetry = false) => {
        // Prevent race conditions
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        if (fetchTimeoutRef.current) {
            clearTimeout(fetchTimeoutRef.current);
        }

        abortControllerRef.current = new AbortController();

        if (!user?.email) {
            console.log("No user email available");
            setError(null);
            setInterviewList([]);
            setLoading(false);
            setHasAttemptedFetch(true);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const result = await supabase
                .from('Interviews')
                .select('jobPosition , duration , interview_id , Interview-Feedback(userEmail)')
                .eq('userEmail', user.email)
                .order('id', { ascending: false });

            if (abortControllerRef.current?.signal.aborted) {
                return;
            }

            if (result.error) {
                throw new Error(result.error.message || 'Failed to fetch interviews');
            }

            setInterviewList(result.data || []);
            setError(null);
            setRetryCount(0);
            setHasAttemptedFetch(true);

            if (!isRetry) {
                toast.success('Scheduled interviews loaded');
            }
        } catch (err) {
            if (err.name === 'AbortError') return;

            console.error('Error fetching interviews:', err);
            setError(err.message);
            setInterviewList([]);
            setHasAttemptedFetch(true);

            // Auto-retry with exponential backoff
            if (retryCount < 3) {
                const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 5000);
                toast.error(`Failed to load. Retrying in ${backoffDelay / 1000}s...`);
                
                fetchTimeoutRef.current = setTimeout(() => {
                    setRetryCount(prev => prev + 1);
                }, backoffDelay);
            } else {
                toast.error('Failed to load interviews');
            }
        } finally {
            setLoading(false);
            if (fetchTimeoutRef.current) {
                clearTimeout(fetchTimeoutRef.current);
            }
        }
    }, [user?.email, retryCount]);

    useEffect(() => {
        GetInterviewList();

        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            if (fetchTimeoutRef.current) {
                clearTimeout(fetchTimeoutRef.current);
            }
        };
    }, [user?.email, GetInterviewList, retryCount]);

    const handleRetry = () => {
        setRetryCount(0);
        GetInterviewList(true);
    };

    // Refetch data when page becomes visible
    usePageVisibility(() => {
        if (user?.email) {
            GetInterviewList();
        }
    }, [user?.email, GetInterviewList]);

    const LoadingSkeleton = () => (
        <div className='grid grid-cols-2 xl:grid-cols-3 gap-5 mt-4'>
            {[1, 2, 3].map((item) => (
                <div key={item} className='p-4 rounded-lg border'>
                    <Skeleton className='h-40 w-full rounded-lg mb-3' />
                    <Skeleton className='h-4 w-3/4 mb-2' />
                    <Skeleton className='h-4 w-1/2' />
                </div>
            ))}
        </div>
    );

    return (
        <div>
            <h2 className='text-bold font-bold text-lg mb-4'>Interview List with Candidate Feedback</h2>

            {loading && <LoadingSkeleton />}

            {error && !loading && (
                <div className='p-4 flex flex-col items-start gap-3 rounded-lg mt-5 bg-red-50 border border-red-200'>
                    <div className='flex items-center gap-2'>
                        <AlertCircle className='text-red-600 h-5 w-5' />
                        <span className='font-semibold text-red-800'>Error: {error}</span>
                    </div>
                    <Button 
                        onClick={handleRetry} 
                        className='bg-red-600 hover:bg-red-700 text-white flex items-center gap-2'
                    >
                        <RotateCcw size={16} /> Retry
                    </Button>
                </div>
            )}

            {!loading && !error && hasAttemptedFetch && interviewList.length === 0 && (
                <div className='p-8 flex flex-col items-center gap-3 rounded-xl mt-5 bg-gray-50'>
                    <Camera className='text-primary bg-blue-100 rounded-lg h-8 w-8 p-2' />
                    <h2>You don't have any interview created!</h2>
                    <Button className='bg-primary'>Create New Interview</Button>
                </div>
            )}

            {!loading && !error && interviewList.length > 0 && (
                <div className='grid grid-cols-2 xl:grid-cols-3 gap-5 mt-4'>
                    {interviewList.map((item, index) => (
                        <InterviewCard interview={item} key={item.interview_id || index} viewDetail={true} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default ScheduledInterview;
