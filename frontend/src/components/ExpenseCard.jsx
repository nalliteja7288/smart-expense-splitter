import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

const ExpenseCard = ({ expense, onDelete }) => {
    const { _id, title, amount, paidBy, createdBy, createdAt, groupId } = expense;
    const date = new Date(createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return (
        <div className="card bg-base-100 shadow-sm border border-base-200 mb-2 hover:bg-base-200 transition-colors">
            <div className="card-body flex-row justify-between items-center p-4">
                <div className="flex flex-col">
                    <div className="text-xs text-gray-500 mb-1">
                        {date} • Added by {createdBy?.name || 'Unknown'}
                    </div>
                    <div className="font-bold text-lg">
                        {title}
                    </div>
                    <div className="text-sm">
                        <span className="font-semibold">{paidBy?.name || 'Someone'}</span> paid {amount.toFixed(2)}
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link to={`/groups/${groupId}/expenses/${_id}/edit`} className="btn btn-ghost btn-xs">
                        <button className="btn btn-xs btn-outline">Edit</button>
                    </Link>
                    <button onClick={onDelete} className="btn btn-ghost btn-xs text-error">
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
};

ExpenseCard.propTypes = {
    expense: PropTypes.object.isRequired,
    currentUserId: PropTypes.string,
    onDelete: PropTypes.func
};

export default ExpenseCard;
