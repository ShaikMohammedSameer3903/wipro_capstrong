package db.migration;

import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Drops the legacy UNIQUE constraint/index on users.username so multiple accounts
 * with different emails can share the same display name / username.
 */
public class V4__AllowDuplicateUsername extends BaseJavaMigration {

    @Override
    public void migrate(Context context) throws Exception {
        Connection connection = context.getConnection();
        String product = connection.getMetaData().getDatabaseProductName().toLowerCase(Locale.ROOT);

        if (product.contains("mysql") || product.contains("mariadb")) {
            List<String> indexes = new ArrayList<>();
            String sql = """
                    SELECT DISTINCT INDEX_NAME
                    FROM INFORMATION_SCHEMA.STATISTICS
                    WHERE TABLE_SCHEMA = DATABASE()
                      AND LOWER(TABLE_NAME) = 'users'
                      AND LOWER(COLUMN_NAME) = 'username'
                      AND NON_UNIQUE = 0
                      AND INDEX_NAME <> 'PRIMARY'
                    """;
            try (PreparedStatement ps = connection.prepareStatement(sql);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    indexes.add(rs.getString(1));
                }
            }
            try (Statement st = connection.createStatement()) {
                for (String idx : indexes) {
                    st.execute("ALTER TABLE users DROP INDEX `" + idx.replace("`", "") + "`");
                }
            }
            return;
        }

        List<String> constraints = new ArrayList<>();
        String h2Sql = """
                SELECT DISTINCT CONSTRAINT_NAME
                FROM INFORMATION_SCHEMA.CONSTRAINT_COLUMN_USAGE
                WHERE UPPER(TABLE_NAME) = 'USERS'
                  AND UPPER(COLUMN_NAME) = 'USERNAME'
                """;
        try (PreparedStatement ps = connection.prepareStatement(h2Sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                constraints.add(rs.getString(1));
            }
        }
        try (Statement st = connection.createStatement()) {
            for (String c : constraints) {
                if (c != null && !c.isBlank() && !"PRIMARY KEY".equalsIgnoreCase(c)) {
                    st.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS \"" + c.replace("\"", "") + "\"");
                }
            }
        }
    }
}
