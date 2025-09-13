import AdminUpload from '../AdminUpload';

export default function AdminUploadExample() {
  return (
    <AdminUpload
      onUpload={(data) => console.log('Upload submitted:', data)}
      onCancel={() => console.log('Upload cancelled')}
    />
  );
}