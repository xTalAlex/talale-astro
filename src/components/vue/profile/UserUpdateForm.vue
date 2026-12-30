<template>
  <div class="card card-sm">
    <div class="card-body h-96">
      <div class="mockup-code h-64 min-w-fit space-y-2">
        <pre data-prefix="$"><code><select 
                v-model="choice"
                :disabled="loading"
                class="bg-neutral text-neutral-content"
                @change="resetInput(); resetErrorBag(); resetSuccessMessage();" 
            >
                <option value="name">Modifica Nome</option>
                <option value="email">Modifica Email</option>
                <option value="password">Modifica Password</option>
                <option value="delete">Elimina Account</option>
            </select></code></pre>
        <pre
          v-if="choice == 'name'"
          data-prefix=">"
          :class="{
            'bg-warning text-warning-content':
              formData.name != props.defaultName,
            'bg-error text-error-content': errorBag.name,
          }"
        ><code><input 
          v-model="formData.name"
          class="bg-transparent"
          type="text" 
          placeholder="Nuovo Nome"
          @input="resetErrorBag"
          /></code></pre>
        <pre
          v-if="choice == 'email'"
          data-prefix=">"
          :class="{
            'bg-warning text-warning-content': formData.email != defaultEmail,
            'bg-error text-error-content': errorBag.email,
          }"
        ><code><input 
          v-model="formData.email"
          class="bg-transparent" 
          type="email"
          placeholder="Nuova Email"
          @input="resetErrorBag"
        /></code></pre>
        <pre
          v-if="choice == 'password'"
          data-prefix=">"
          :class="{ 'bg-error text-error-content': errorBag.password }"
        ><code><input 
          v-model="formData.currentPassword"
          class="bg-transparent" 
          type="password"
          placeholder="Password attuale"
          @input="resetErrorBag"
        /></code></pre>
        <pre
          v-if="choice == 'password'"
          data-prefix=">"
          :class="{ 'bg-error text-error-content': errorBag.password }"
        ><code><input 
          v-model="formData.password"
          class="bg-transparent" 
          type="password"
          placeholder="Nuova password"
          @input="resetErrorBag"
        /></code></pre>
        <pre
          v-if="choice == 'password'"
          data-prefix=">"
          :class="{ 'bg-error text-error-content': errorBag.password }"
        ><code><input 
          v-model="formData.passwordConfirm"
          class="bg-transparent" 
          type="password"
          placeholder="Conferma password"
          @input="resetErrorBag"
        /></code></pre>
        <pre
          v-if="choice == 'delete'"
          data-prefix=">"
          :class="{
            'bg-error text-error-content': errorBag.delete,
          }"
        ><code><input 
          v-model="formData.deleteConfirm"
          class="bg-transparent" 
          type="text"
          placeholder="sudo delete"
          @input="resetErrorBag"
        /></code></pre>
        <pre
          v-show="errorBag[choice]"
          data-prefix="$"
          class="text-error"
        ><code v-text="errorBag[choice]"></code></pre>
        <pre
          v-show="successMessage"
          data-prefix="$"
          class="text-success"
        ><code v-text="successMessage"></code></pre>
      </div>
      <div class="card-actions justify-end">
        <button
          class="btn uppercase"
          :class="{
            [btnColor]: true,
            'btn-disabled': !isValueChanged || successMessage,
            loading: loading,
          }"
          :disabled="!isValueChanged || successMessage"
          @click="submit"
        >
          {{ choice == "delete" ? "Elimina" : "Salva" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";

import { logout } from "@src/lib/authActions";
import {
  updateUser,
  deleteUser,
  changePassword,
  changeEmail,
} from "@src/lib/authClient";

const props = defineProps({
  defaultName: {
    type: String,
    required: false,
    default: "",
  },
  defaultEmail: {
    type: String,
    required: false,
    default: "",
  },
});

const emit = defineEmits(["userUpdated"]);

const successMessages = {
  name: "Nome aggiornato!",
  email: "Email di conferma inviata al nuovo indirizzo!",
  password: "Password aggiornata!",
  delete: "Account eliminato con successo!",
};

const choice = ref("name");
const loading = ref(false);
const formData = ref({
  name: props.defaultName,
  email: props.defaultEmail,
  currentPassword: null,
  password: null,
  passwordConfirm: null,
  deleteConfirm: null,
});
const errorBag = ref({
  name: null,
  email: null,
  password: null,
  delete: null,
});
const successMessage = ref(null);

const isValueChanged = computed(() => {
  let changed = false;
  switch (choice.value) {
    case "password":
      changed =
        formData.value.currentPassword &&
        formData.value.password &&
        formData.value.passwordConfirm;
      break;
    case "delete":
      changed = formData.value.deleteConfirm === "sudo delete";
      break;
    case "name":
      changed = formData.value[choice.value] != props.defaultName;
      break;
    case "email":
      changed = formData.value[choice.value] != props.defaultEmail;
      break;
  }
  return changed;
});

const btnColor = computed(() => {
  let color = "btn-secondary";
  //if(successMessage.value) color = 'btn-success';
  if (choice.value === "delete") color = "btn-error";
  else if (errorBag.value[choice.value]) color = "btn-error";
  return color;
});

function resetInput() {
  formData.value.name = props.defaultName;
  formData.value.email = props.defaultEmail;
  formData.value.currentPassword = null;
  formData.value.password = null;
  formData.value.passwordConfirm = null;
  formData.value.deleteConfirm = null;
}

function resetErrorBag() {
  errorBag.value = {
    name: null,
    email: null,
    password: null,
    delete: null,
  };
}

function resetSuccessMessage() {
  successMessage.value = null;
}

function validate() {
  let isValid = true;
  if (choice.value == "password") {
    if (formData.value.password != formData.value.passwordConfirm) {
      errorBag.value.password = "Le password non coincidono";
      isValid = false;
    }
  }
  if (choice.value == "delete") {
    if (formData.value.deleteConfirm !== "sudo delete") {
      errorBag.value.delete = "Comando non riconosciuto";
      isValid = false;
    }
  }
  return isValid;
}

function submit() {
  if (!loading.value && !successMessage.value && isValueChanged.value) {
    successMessage.value = null;
    loading.value = true;
    if (validate()) {
      if (choice.value === "delete") {
        deleteUser()
          .then(({ error }) => {
            if (!error) {
              successMessage.value = successMessages[choice.value];
              void logout();
            } else {
              console.error("Failed to delete user", error);
              errorBag.value[choice.value] = "Errore durante l'eliminazione";
            }
            loading.value = false;
          })
          .catch((error) => {
            console.error("Failed to delete user", error);
            loading.value = false;
            errorBag.value[choice.value] = "Errore durante l'eliminazione";
          });
      } else {
        let action = null;
        switch (choice.value) {
          case "name":
            action = updateUser({ name: formData.value.name });
            break;
          case "email":
            action = changeEmail({
              newEmail: formData.value.email,
              callbackURL: "/",
            });
            break;
          case "password":
            action = changePassword({
              newPassword: formData.value.password,
              currentPassword: formData.value.currentPassword,
            });
            break;
        }
        if (action) {
          action
            .then(({ error }) => {
              if (!error) {
                successMessage.value = successMessages[choice.value];
              } else {
                console.error("Failed to update user", error);
                errorBag.value[choice.value] = "Errore durante l'aggiornamento";
              }
              loading.value = false;
              emit("userUpdated");
            })
            .catch((error) => {
              console.error("Failed to update user", error);
              loading.value = false;
              errorBag.value[choice.value] = "Errore durante l'aggiornamento";
            });
        } else {
          loading.value = false;
        }
      }
    } else loading.value = false;
  }
}
</script>
