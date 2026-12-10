import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { useItems } from '../context/ItemContext';
import { useToast } from '../context/ToastContext';
import { fromLocalInputValue } from '../lib/datetime';
import PageHeader from '../components/PageHeader';
import ItemForm from '../components/ItemForm';

const CreateItem = () => {
  const { createItem, loading } = useItems();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ title: '', description: '', startingPrice: '', category: '', image: '', endDate: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createItem({ ...formData, startingPrice: parseFloat(formData.startingPrice), endDate: fromLocalInputValue(formData.endDate) });
      addToast('Lot listed. Bidding is open.', 'success');
      navigate('/my-auctions');
    } catch (err) {
      addToast(err.response?.data?.message || "The lot wasn't listed. Check the fields and try again.", 'error');
    }
  };

  return (
    <div className="page" id="create-item-page">
      <div className="wrap">
        <Link to="/my-auctions" className="inline-flex items-center gap-1 text-[13px] text-bone-3 hover:text-bone">
          <ChevronLeft className="h-3.5 w-3.5" /> Your listings
        </Link>
        <PageHeader className="mt-5" size="md" title="List a lot" description="It goes live as soon as you publish and closes at the time you set." />
        <div className="mt-10">
          <ItemForm value={formData} onChange={setFormData} onSubmit={handleSubmit} submitting={loading} submitLabel="Publish lot" mode="create" />
        </div>
      </div>
    </div>
  );
};

export default CreateItem;
