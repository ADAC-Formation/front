import FormInput from "../../atoms/FormInput/FormInput";
import Alert from "../../atoms/Alert/Alert";
import styles from "./FormField.module.css";

// `as` : "input" (défaut), "select" (avec ses <option> en enfants) ou "textarea".
// `...inputProps` (onChange, onBlur, autoComplete, value, defaultValue…) et `ref` sont transmis
// au champ : compatible avec `register` de React Hook Form comme avec un champ contrôlé.
const FormField = ({
  as,
  label,
  type = "text",
  name,
  placeholder,
  required = false,
  error,
  ref,
  ...inputProps
}) => {
  const errorId = `${name}-error`;

  return (
    <div className={styles.field}>
      {/* RGAA 11.10 : obligatoire ou facultatif, visible avant l'envoi. Hors du <label> et masqué aux lecteurs
          d'écran, qui l'entendent par l'attribut `required` : le nom du champ reste l'étiquette seule. */}
      <div className={styles.labelRow}>
        <label htmlFor={name} className={styles.label}>
          {label}
        </label>
        <span className={styles.necessity} aria-hidden="true">
          {required ? "(obligatoire)" : "(facultatif)"}
        </span>
      </div>

      <FormInput
        as={as}
        id={name}
        ref={ref}
        type={type}
        name={name}
        placeholder={placeholder}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />

      {error && (
        <Alert variant="error" id={errorId}>
          {error}
        </Alert>
      )}
    </div>
  );
};

export default FormField;
