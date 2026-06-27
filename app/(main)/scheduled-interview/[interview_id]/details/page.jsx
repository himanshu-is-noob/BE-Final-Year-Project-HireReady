"use client"
import { useUser } from '@/app/provider';
import { usePageVisibility } from '@/hooks/usePageVisibility';
import { supabase } from '@/services/supabaseClient';
import { useParams } from 'next/navigation'
import React, { useEffect, useState, useRef, useCallback } from 'react'
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import InterviewDetailContainer from './_components/InterviewDetailContainer';
import CandidateList from './_components/CandidateList';

function InterviewDetails() {
    const { interview_id } = useParams();
    const { user } = useUser();
    const [interviewDetail, setInterviewDetail] = useState(null);
    const [loading, setLoading] = useState(true); // Start with true
    const [error, setError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);
    const abortControllerRef = useRef(null);
    const fetchTimeoutRef = useRef(null);

    const GetInterviewDetail = useCallback(async (isRetry = false) => {
        // Prevent race conditions
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        if (fetchTimeoutRef.current) {
            clearTimeout(fetchTimeoutRef.current);
        }

        abortControllerRef.current = new AbortController();

        if (!user?.email || !interview_id) {
            console.log("Missing user email or interview_id");
            setError(null);
            setInterviewDetail(null);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const result = await supabase
                .from('Interviews')
                .select('created_at,jobPosition ,jobDescription,questionList, type, duration , interview_id , Interview-Feedback(userEmail,userName,feedback,created_at)')
                .eq('userEmail', user.email)
                .eq('interview_id', interview_id);

            if (abortControllerRef.current?.signal.aborted) {
                return;
            }

            if (result.error) {
                throw new Error(result.error.message || 'Failed to fetch interview details');
            }

            if (!result.data || result.data.length === 0) {
                throw new Error('Interview not found');
            }

            setInterviewDetail(result.data[0]);
            setError(null);
            setRetryCount(0);

            if (!isRetry) {
                toast.success('Interview details loaded');
            }
        } catch (err) {
            if (err.name === 'AbortError') return;

            console.error('Error fetching interview detail:', err);
            setError(err.message);
            setInterviewDetail(null);

            // Auto-retry with exponential backoff
            if (retryCount < 3) {
                const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 5000);
                toast.error(`Failed to load. Retrying in ${backoffDelay / 1000}s...`);
                
                fetchTimeoutRef.current = setTimeout(() => {
                    setRetryCount(prev => prev + 1);
                }, backoffDelay);
            } else {
                toast.error('Failed to load interview details');
            }
        } finally {
            setLoading(false);
            if (fetchTimeoutRef.current) {
                clearTimeout(fetchTimeoutRef.current);
            }
        }
    }, [user?.email, interview_id, retryCount]);

    useEffect(() => {
        GetInterviewDetail();

        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            if (fetchTimeoutRef.current) {
                clearTimeout(fetchTimeoutRef.current);
            }
        };
    }, [user?.email, interview_id, GetInterviewDetail, retryCount]);

    const handleRetry = () => {
        setRetryCount(0);
        GetInterviewDetail(true);
    };

    // Refetch data when page becomes visible
    usePageVisibility(() => {
        if (user?.email && interview_id) {
            GetInterviewDetail();
        }
    }, [user?.email, interview_id, GetInterviewDetail]);

    const LoadingSkeleton = () => (
        <div>
            <Skeleton className='h-8 w-1/2 mb-4' />
            <div className='space-y-4'>
                <Skeleton className='h-40 w-full' />
                <Skeleton className='h-40 w-full' />
            </div>
        </div>
    );

    return (
        <div>
            <h2 className='font-bold text-xl mb-4'>Interview Detail</h2>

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

            {!loading && !error && interviewDetail && (
                <>
                    <InterviewDetailContainer interviewDetail={interviewDetail} />
                    <CandidateList candidateList={interviewDetail?.['Interview-Feedback']} />
                </>
            )}
        </div>
    );
}

export default InterviewDetails;
