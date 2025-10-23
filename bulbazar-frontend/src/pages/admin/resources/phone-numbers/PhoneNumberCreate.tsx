import {Create, minLength, NumberInput, SimpleForm, TextInput} from "react-admin"

export const PhoneNumberCreate = () => {

    const transformForm = (form: any) => {
        return form;
    }

    return <Create transform={transformForm}>
        <SimpleForm>
            <TextInput source="phone" validate={minLength(5)} name="phone"/>
            <TextInput source="country" validate={minLength(2)} name="country"/>
            <TextInput source="provider" validate={minLength(5)} name="provider"/>
            {/* Add other fields as needed */}
        </SimpleForm>
    </Create>

}