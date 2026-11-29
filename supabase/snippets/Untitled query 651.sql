SELECT
    has_table_privilege(
        'authenticated', 'public.transactions', 'SELECT'
    ) AS can_select,

    has_table_privilege(
        'authenticated', 'public.transactions', 'DELETE'
    ) AS can_delete,

    has_column_privilege(
        'authenticated', 'public.transactions', 'amount', 'INSERT'
    ) AS can_insert_amount,

    has_column_privilege(
        'authenticated', 'public.transactions', 'amount', 'UPDATE'
    ) AS can_update_amount,

    has_column_privilege(
        'authenticated', 'public.transactions', 'description', 'INSERT'
    ) AS can_insert_description,

    has_column_privilege(
        'authenticated', 'public.transactions', 'description', 'UPDATE'
    ) AS can_update_description;