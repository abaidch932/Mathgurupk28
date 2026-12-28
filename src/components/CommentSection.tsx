import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, MessageSquare, Send } from 'lucide-react';
import { isSupabaseConfigured, SUPABASE_NOT_CONFIGURED_MESSAGE } from '../lib/supabase';
import { listApprovedComments, submitStudentComment } from '../services/dataService';
import { LIMITS, StudentComment } from '../types';

interface CommentSectionProps {
  title?: string;
}

const COOLDOWN_KEY = 'mgpk_last_comment_ts';
const COOLDOWN_MS = 20_000;

export function CommentSection({ title = 'Math Guru PK' }: CommentSectionProps) {
  const [comments, setComments] = useState<StudentComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [studentName, setStudentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setLoadError('');
    listApprovedComments()
      .then((rows) => {
        if (active) setComments(rows);
      })
      .catch((err) => {
        if (active) {
          setComments([]);
          setLoadError(err instanceof Error ? err.message : 'Unable to load comments right now.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isSupabaseConfigured) {
      setError(SUPABASE_NOT_CONFIGURED_MESSAGE);
      return;
    }

    // Spam trap honeypot field
    if (honeypot.trim().length > 0) {
      setSuccess('Thank you! Your comment has been submitted for approval.');
      setStudentName('');
      setCommentText('');
      return;
    }

    const last = Number(sessionStorage.getItem(COOLDOWN_KEY) || '0');
    if (Date.now() - last < COOLDOWN_MS) {
      setError('Please wait a few seconds before submitting another comment.');
      return;
    }

    const cleanName = studentName.trim();
    const cleanBody = commentText.trim();
    if (cleanName.length < LIMITS.COMMENT_NAME_MIN) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (cleanBody.length < LIMITS.COMMENT_BODY_MIN) {
      setError('Please write a comment (at least 2 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitStudentComment({
        student_name: cleanName,
        comment: cleanBody,
      });
      sessionStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      setStudentName('');
      setCommentText('');
      setSuccess('Thank you! Your comment has been submitted and will appear once approved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit your comment right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-14 pt-10 border-t border-brand-gray" aria-labelledby="comments-heading">
      <div className="flex items-center gap-2.5 mb-2">
        <MessageSquare className="w-5 h-5 text-brand-purple" />
        <h2 id="comments-heading" className="text-2xl font-bold text-brand-navy">
          Student Comments
        </h2>
      </div>
      <p className="text-sm text-brand-navy/65 mb-8">
        Ask a question or share feedback about {title}. New comments appear after admin approval.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-brand-purple-soft rounded-3xl p-6 space-y-4"
        >
          <h3 className="text-base font-semibold text-brand-navy">Leave a Comment</h3>

          <div className="hidden" aria-hidden="true">
            <label htmlFor="comment-website">Website</label>
            <input
              id="comment-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="comment-student-name"
              className="block text-sm font-medium text-brand-navy mb-1.5"
            >
              Student Name
            </label>
            <input
              id="comment-student-name"
              type="text"
              required
              maxLength={LIMITS.COMMENT_NAME_MAX}
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="e.g. Ayesha Khan"
              className="w-full h-11 px-4 rounded-xl bg-white border border-brand-purple-light text-sm text-brand-navy placeholder:text-brand-navy/40 focus:outline-none focus:ring-2 focus:ring-brand-purple"
            />
          </div>

          <div>
            <label
              htmlFor="comment-body"
              className="block text-sm font-medium text-brand-navy mb-1.5"
            >
              Comment
            </label>
            <textarea
              id="comment-body"
              required
              rows={4}
              maxLength={LIMITS.COMMENT_BODY_MAX}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write your question or helpful feedback..."
              className="w-full p-4 rounded-xl bg-white border border-brand-purple-light text-sm text-brand-navy placeholder:text-brand-navy/40 focus:outline-none focus:ring-2 focus:ring-brand-purple resize-y"
            />
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 rounded-xl px-3.5 py-2.5" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="text-sm text-emerald-800 bg-emerald-50 rounded-xl px-3.5 py-2.5 flex items-start gap-2" role="status">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{success}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-xl bg-brand-purple text-white text-sm font-medium hover:bg-brand-purple-dark transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Submitting...' : 'Submit Comment'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="bg-brand-gray rounded-2xl p-5 animate-pulse h-24" />
              ))}
            </div>
          ) : loadError ? (
            <div className="bg-red-50 rounded-2xl p-5 text-sm text-red-700" role="alert">
              {loadError}
            </div>
          ) : !isSupabaseConfigured ? (
            <div className="bg-brand-purple-soft rounded-3xl p-8 text-center">
              <p className="text-sm text-brand-navy/70">
                Connect Supabase to load and submit student comments.
              </p>
            </div>
          ) : comments.length === 0 ? (
            <div className="bg-white rounded-3xl border border-brand-gray p-8 text-center">
              <p className="text-sm text-brand-navy/65">
                No approved comments yet. Be the first student to leave a comment!
              </p>
            </div>
          ) : (
            comments.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl p-5 shadow-sm border border-brand-gray"
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <h4 className="text-sm font-semibold text-brand-navy">{item.student_name}</h4>
                  {item.created_at && (
                    <time className="text-xs text-brand-navy/50 tabular-nums">
                      {new Date(item.created_at).toLocaleDateString('en-PK', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </time>
                  )}
                </div>
                <p className="text-sm text-brand-navy/80 leading-relaxed whitespace-pre-line">
                  {item.comment}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
