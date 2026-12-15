import { type SchemaRules } from '@adonisjs/lucid/types/schema_generator'

/**
 * Types des colonnes enum et jsonb, que le générateur traduirait sinon en `string` / `any`.
 */
export default {
  tables: {
    packages: {
      columns: {
        ecosystem: {
          tsType: 'Ecosystem',
          imports: [{ source: '#models/package', typeImports: ['Ecosystem'] }],
        },
      },
    },
    vulnerabilities: {
      columns: {
        severity: {
          tsType: 'Severity',
          imports: [{ source: '#services/osv_client', typeImports: ['Severity'] }],
        },
        affected_ranges: {
          tsType: 'AffectedRange[]',
          imports: [{ source: '#models/vulnerability', typeImports: ['AffectedRange'] }],
        },
      },
    },
    ai_summaries: {
      columns: {
        effort: {
          tsType: 'Effort',
          imports: [{ source: '#models/ai_summary', typeImports: ['Effort'] }],
        },
      },
    },
    project_dependencies: {
      columns: {
        status: {
          tsType: 'DependencyStatus',
          imports: [{ source: '#services/dependency_rules', typeImports: ['DependencyStatus'] }],
        },
      },
    },
    events: {
      columns: {
        type: {
          tsType: 'EventType',
          imports: [{ source: '#models/event', typeImports: ['EventType'] }],
        },
        payload: {
          tsType: 'EventPayload',
          imports: [{ source: '#models/event', typeImports: ['EventPayload'] }],
        },
      },
    },
  },
} satisfies SchemaRules
