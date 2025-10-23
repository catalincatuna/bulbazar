import {Create, minLength, NumberInput, SimpleForm, TextInput} from "react-admin"

export const InvitationCodeCreate = () => {

    const transformForm = (form: any) => {
        form.duration = form.duration * 1000 * 60 * 60 * 24 * 30;
        return form;
    }

    return <Create transform={transformForm}>
        <SimpleForm>
            <TextInput source="code" validate={minLength(5)} name="code"/>
            <NumberInput name="duration" source="duration" label={'Months duration'}/>
            {/* Add other fields as needed */}
        </SimpleForm>
    </Create>

}