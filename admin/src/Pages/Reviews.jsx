import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { CheckCircle2, Eye, Star, Trash2 } from 'lucide-react';
import { EmptyState, LoadingState, PageHeader, StatusBadge, TableShell } from '../Components/AdminUI';
import { adminRequest, getErrorMessage } from '../lib/adminApi';

const Reviews = ({ token }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const data = await adminRequest(token, {
        method: 'GET',
        url: '/api/admin/reviews',
      });
      setReviews(data.reviews);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [token]);

  const updateReview = async (review, patch) => {
    try {
      const data = await adminRequest(token, {
        method: 'PATCH',
        url: `/api/admin/reviews/${review.id}`,
        data: patch,
      });
      toast.success(data.message);
      await fetchReviews();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow='Community signal'
        title='Moderate reviews without losing product context.'
        copy='Approve useful feedback, remove unsafe entries, and keep every review tied to a verified order.'
      />

      {loading ? <LoadingState /> : reviews.length === 0 ? (
        <EmptyState title='No reviews yet' copy='Customer reviews will appear here after completed orders.' />
      ) : (
        <TableShell>
          <table className='admin-table'>
            <thead>
              <tr>
                <th>Product</th>
                <th>Customer</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => (
                <tr key={review.id}>
                  <td>{review.product?.title}</td>
                  <td>{review.user?.name || review.user?.email}</td>
                  <td>
                    <span className='inline-flex items-center gap-1 font-black text-[#b65b6b]'>
                      <Star size={16} fill='currentColor' />
                      {review.rating}
                    </span>
                  </td>
                  <td className='max-w-md text-sm font-semibold leading-6 text-[#667085]'>{review.comment || 'No written comment'}</td>
                  <td><StatusBadge value={review.approved ? 'approved' : 'pending'} /></td>
                  <td>
                    <div className='flex gap-2'>
                      <button className='admin-button admin-button-secondary !min-h-9 px-3' onClick={() => updateReview(review, { approved: !review.approved })}>
                        {review.approved ? <Eye size={15} /> : <CheckCircle2 size={15} />}
                      </button>
                      <button className='admin-button admin-button-danger !min-h-9 px-3' onClick={() => updateReview(review, { isDeleted: true })}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableShell>
      )}
    </div>
  );
};

export default Reviews;
