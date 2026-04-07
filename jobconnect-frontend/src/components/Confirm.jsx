import { toast } from 'react-toastify';


// Custom confirmation dialog using toast

export const showConfirm = (message, onConfirm, onCancel) => {
  const ConfirmToast = ({ closeToast }) => (
    <div>
      <p className="mb-3">{message}</p>
      <div className="flex gap-2">
        <button
          onClick={() => {
            onConfirm();
            closeToast();
          }}
          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
        >
          Confirm
        </button>
        <button
          onClick={() => {
            if (onCancel) onCancel();
            closeToast();
          }}
          className="px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700"
        >
          Cancel
        </button>
      </div>
    </div>
  );

  toast(<ConfirmToast />, {
    position: 'top-center',
    autoClose: false,
    closeButton: false,
    draggable: false,
  });
};