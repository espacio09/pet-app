import { Checkbox, FormControlLabel, TextField } from "@mui/material";

interface FollowUpFieldsProps {
  checked: boolean;
  date: string;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
  onDateChange: (date: string) => void;
}

export default function FollowUpFields({
  checked,
  date,
  disabled,
  onCheckedChange,
  onDateChange,
}: FollowUpFieldsProps) {
  return (
    <>
      <FormControlLabel
        control={
          <Checkbox
            checked={checked}
            disabled={disabled}
            onChange={(event) => onCheckedChange(event.target.checked)}
          />
        }
        label="Follow-up"
      />
      {checked && (
        <TextField
          label="Follow-up date"
          type="date"
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          disabled={disabled}
          required
        />
      )}
    </>
  );
}
