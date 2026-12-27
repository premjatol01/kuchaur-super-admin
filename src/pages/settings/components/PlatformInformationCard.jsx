import SectionCard from './SectionCard';
import TextField from './TextField';

export default function PlatformInformationCard({ register, errors, editing }) {
  return (
    <SectionCard title="Platform Information" description="General company and contact information for the platform.">
      <div className="space-y-4">
        <TextField
          id="companyName"
          label="Company Name"
          maxLength={100}
          editing={editing}
          error={errors.companyName?.message}
          {...register('companyName')}
        />
        <TextField
          id="supportEmail"
          label="Support Email"
          type="email"
          maxLength={100}
          editing={editing}
          error={errors.supportEmail?.message}
          {...register('supportEmail')}
        />
        <TextField
          id="supportPhone"
          label="Support Phone"
          maxLength={20}
          editing={editing}
          error={errors.supportPhone?.message}
          {...register('supportPhone')}
        />
        <TextField
          id="websiteUrl"
          label="Website URL"
          maxLength={250}
          editing={editing}
          error={errors.websiteUrl?.message}
          {...register('websiteUrl')}
        />
      </div>

      <TextField
        id="address"
        label="Platform Address"
        maxLength={300}
        textarea
        editing={editing}
        error={errors.address?.message}
        {...register('address')}
      />

      <TextField
        id="copyrightText"
        label="Copyright Text"
        maxLength={150}
        editing={editing}
        error={errors.copyrightText?.message}
        {...register('copyrightText')}
      />
    </SectionCard>
  );
}
