import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useItems } from '../context/ItemContext';
import { useToast } from '../context/ToastContext';
import { fromLocalInputValue, toLocalInputValue } from '../lib/datetime';
import PageHeader from '../components/PageHeader';
import ItemForm from '../components/ItemForm';

const UpdateItem = () => {
  const { id } = useParams();
  const { fetchItemById, updateItem, loading } = useItems();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ title: '', description: '', startingPrice: '', category: '', image: '', endDate: '', status: 'active' });
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { item } = await fetchItemById(id);
        setFormData({
          title: item.title || '',
          description: item.description || '',
          startingPrice: item.startingPrice || '',
          category: item.category || '',
          image: item.image || '',
          endDate: item.endDate ? toLocalInputValue(item.endDate) : '',
          status: item.status || 'active',
        });
      } catch {
        addToast("This lot couldn't be loaded", 'error');
        navigate(-1);
      } finally {
        setPageLoading(false);
      }
    };
    load();
  }, [id, fetchItemById, addToast, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateItem(id, { ...formData, startingPrice: parseFloat(formData.startingPrice), endDate: fromLocalInputValue(formData.endDate) });
      addToast('Changes saved', 'success');
      navigate(`/items/${id}`);
    } catch (err) {
      addToast(err.response?.data?.message || "Your changes weren't saved. Try again.", 'error');
    }
  };

  return (
    <div className="page" id="update-item-page">
      <div className="wrap">
        <Link to={`/items/${id}`} className="inline-flex items-center gap-1 text-[13px] text-bone-3 hover:text-bone">
          <ChevronLeft className="h-3.5 w-3.5" /> Back to lot
        </Link>
        <PageHeader className="mt-5" size="md" title="Edit lot" description="Changes appear on the lot page as soon as you save." />
        <div className="mt-10">
          {pageLoading ? (
            <div className="space-y-4" aria-busy="true">
              {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-11 w-full max-w-xl" />)}
            </div>
          ) : (
            <ItemForm value={formData} onChange={setFormData} onSubmit={handleSubmit} submitting={loading} submitLabel="Save changes" mode="edit" idPrefix="edit" />
          )}
        </div>
      </div>
    </div>
  );
};

export default UpdateItem;
