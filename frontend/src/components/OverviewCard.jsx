import PropTypes from 'prop-types';

const OverviewCard = ({ metrics }) => {
    const { totalGroupSpend, totalPaidByUser, userShare, userNetBalance } = metrics;

    let balanceText = "You are all settled up";
    let balanceColor = "text-gray-500";

    if (userNetBalance > 0.01) {
        balanceText = `You are owed ${userNetBalance.toFixed(2)}`;
        balanceColor = "text-success";
    } else if (userNetBalance < -0.01) {
        balanceText = `You owe ${Math.abs(userNetBalance).toFixed(2)}`;
        balanceColor = "text-error";
    }

    return (
        <div className="card bg-base-100 shadow-md border border-base-300 mb-6">
            <div className="card-body">
                <h2 className="card-title text-xl mb-4">Overview</h2>

                <div className="flex flex-col gap-3">
                    <div className="flex justify-between items-center border-b pb-2 border-base-200">
                        <span className="text-gray-600">Total Group Spend</span>
                        <span className="font-bold text-lg">{totalGroupSpend.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center border-b pb-2 border-base-200">
                        <span className="text-gray-600">Total you paid</span>
                        <span className="font-bold">{totalPaidByUser.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center border-b pb-2 border-base-200">
                        <span className="text-gray-600">Your share</span>
                        <span className="font-bold text-warning">{userShare.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                        <span className="text-gray-600 font-medium">Personal Balance</span>
                        <span className={`font-bold text-xl ${balanceColor}`}>{balanceText}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

OverviewCard.propTypes = {
    metrics: PropTypes.shape({
        totalGroupSpend: PropTypes.number,
        totalPaidByUser: PropTypes.number,
        userShare: PropTypes.number,
        userNetBalance: PropTypes.number
    }).isRequired
};

export default OverviewCard;
